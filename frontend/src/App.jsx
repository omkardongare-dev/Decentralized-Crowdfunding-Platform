import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ethers } from 'ethers';
import { ArrowDownLeft, ArrowUpRight, BadgeCheck, Blocks, BookOpen, Check, ChevronRight, CircleDollarSign, Clock3, Github, HeartHandshake, Leaf, Menu, Plus, Search, ShieldCheck, Sparkles, Wallet, X } from 'lucide-react';

const API = 'http://localhost:8080/api';
const short = (s='') => s.length > 14 ? `${s.slice(0, 7)}…${s.slice(-5)}` : s;
const money = n => `${Number(n || 0).toLocaleString('en-US', {maximumFractionDigits: 4})} ETH`;
const timeLeft = deadline => {
  const diff = new Date(deadline) - new Date();
  if (diff <= 0) return 'Ended';
  const days = Math.floor(diff / 86400000);
  return days > 0 ? `${days} days left` : `${Math.max(1, Math.floor(diff / 3600000))} hours left`;
};
const seed = [
  {id:'demo-1', title:'Community Library', description:'Help a neighborhood build a small library with books, desks, and study resources.', creatorAddress:'0x1234567890123456789012345678901234567890', targetAmount:5, raisedAmount:2.15, deadline:new Date(Date.now()+20*86400000).toISOString(), status:'ACTIVE', category:'Education', icon:'book'},
  {id:'demo-2', title:'Clean Water Initiative', description:'Support water filters and safe drinking-water access for a local community.', creatorAddress:'0xabcdefabcdefabcdefabcdefabcdefabcdefabcd', targetAmount:8, raisedAmount:5.4, deadline:new Date(Date.now()+35*86400000).toISOString(), status:'ACTIVE', category:'Environment', icon:'leaf'},
  {id:'demo-3', title:'Student Innovation Lab', description:'Raise funds for low-cost electronics kits and shared project equipment.', creatorAddress:'0x9876543210987654321098765432109876543210', targetAmount:3.5, raisedAmount:1.72, deadline:new Date(Date.now()+14*86400000).toISOString(), status:'ACTIVE', category:'Technology', icon:'spark'},
];
const categories = ['All campaigns', 'Education', 'Environment', 'Technology', 'Community'];
const contractAddress = import.meta.env.VITE_CROWDFUNDING_CONTRACT || '';
const abi = [
  'function createCampaign(string title,string description,uint256 targetWei,uint256 deadline) returns (uint256)',
  'function donate(uint256 campaignId) payable',
  'function campaignCount() view returns (uint256)',
  'function campaigns(uint256) view returns (address creator,string title,string description,uint256 target,uint256 raised,uint256 deadline,bool withdrawn)',
  'event CampaignCreated(uint256 indexed campaignId,address indexed creator,string title,uint256 target,uint256 deadline)',
  'event DonationReceived(uint256 indexed campaignId,address indexed donor,uint256 amount)'
];

function App() {
  const [campaigns, setCampaigns] = useState(seed);
  const [connected, setConnected] = useState('');
  const [activeTab, setActiveTab] = useState('Explore');
  const [category, setCategory] = useState('All campaigns');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [chainMode, setChainMode] = useState(false);
  const [donations, setDonations] = useState({});
  const [form, setForm] = useState({title:'', description:'', targetAmount:'1', deadline:''});
  const [donateAmount, setDonateAmount] = useState('0.05');
  const [selected, setSelected] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const r = await fetch(`${API}/campaigns`);
      if (!r.ok) throw new Error('API unavailable');
      const data = await r.json();
      if (data.length) { setCampaigns(data.map(c => ({...c, category:'Community', icon:'spark'}))); setChainMode(false); }
    } catch { /* frontend demo mode remains usable */ }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const connectWallet = async () => {
    if (!window.ethereum) { setNotice('MetaMask was not detected. Install the MetaMask browser extension to connect a wallet.'); return; }
    try {
      const accounts = await window.ethereum.request({method:'eth_requestAccounts'});
      setConnected(accounts[0] || '');
      setNotice('Wallet connected.');
    } catch { setNotice('Wallet connection was cancelled.'); }
  };

  const getContract = async () => {
    if (!window.ethereum || !contractAddress) throw new Error('Set VITE_CROWDFUNDING_CONTRACT after deploying the contract to enable blockchain transactions.');
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return new ethers.Contract(contractAddress, abi, signer);
  };

  const createCampaign = async e => {
    e.preventDefault(); setLoading(true);
    try {
      if (!form.title.trim() || !form.description.trim() || Number(form.targetAmount) <= 0 || !form.deadline) throw new Error('Complete all fields with a valid target and deadline.');
      if (new Date(form.deadline) <= new Date()) throw new Error('Choose a future deadline.');
      if (chainMode && contractAddress) {
        const c = await getContract();
        const tx = await c.createCampaign(form.title, form.description, ethers.parseEther(form.targetAmount), Math.floor(new Date(form.deadline).getTime()/1000));
        await tx.wait();
        setNotice('Campaign transaction confirmed on blockchain.');
      } else {
        const payload = {title:form.title, description:form.description, creatorAddress:connected || 'demo-wallet', targetAmount:Number(form.targetAmount), deadline:new Date(form.deadline).toISOString().slice(0,19)};
        try {
          const r = await fetch(`${API}/campaigns`, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)});
          if (!r.ok) throw new Error('Backend unavailable');
          const c = await r.json(); setCampaigns(prev => [{...c,category:'Community',icon:'spark'}, ...prev]);
        } catch {
          setCampaigns(prev => [{...payload,id:`local-${Date.now()}`,raisedAmount:0,status:'ACTIVE',category:'Community',icon:'spark',createdAt:new Date().toISOString()}, ...prev]);
        }
        setNotice('Campaign created in demo mode. Connect the deployed contract for on-chain creation.');
      }
      setForm({title:'',description:'',targetAmount:'1',deadline:''}); setModal(null); await refresh();
    } catch(err) { setNotice(err.message || 'Could not create campaign.'); }
    finally { setLoading(false); }
  };

  const donate = async e => {
    e.preventDefault(); if (!selected) return; setLoading(true);
    try {
      if (Number(donateAmount) <= 0) throw new Error('Donation amount must be greater than zero.');
      if (chainMode && contractAddress) {
        const c = await getContract();
        const tx = await c.donate(Number(selected.id), {value:ethers.parseEther(donateAmount)});
        await tx.wait();
        setNotice('Donation transaction confirmed on blockchain.');
        await refresh();
      } else {
        const payload = {donorAddress:connected || 'demo-donor', amount:Number(donateAmount), transactionHash:`demo-${Date.now()}`};
        let success = false;
        if (!String(selected.id).startsWith('local-') && !String(selected.id).startsWith('demo-')) {
          try {
            const r = await fetch(`${API}/campaigns/${selected.id}/donations`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
            if (r.ok) { success = true; await refresh(); }
          } catch {}
        }
        if (!success) setCampaigns(prev => prev.map(c => c.id === selected.id ? {...c, raisedAmount:Number(c.raisedAmount||0)+Number(donateAmount)} : c));
        setDonations(prev => ({...prev,[selected.id]:[{amount:donateAmount, donor:connected || 'Demo donor', date:new Date().toISOString()},...(prev[selected.id]||[])]}));
        setNotice('Demo contribution recorded in the demo interface only. No cryptocurrency was transferred.');
      }
      setModal(null);
    } catch(err) { setNotice(err.message || 'Donation failed.'); }
    finally { setLoading(false); }
  };

  const filtered = useMemo(() => campaigns.filter(c => {
    const match = `${c.title} ${c.description}`.toLowerCase().includes(search.toLowerCase());
    const cat = category === 'All campaigns' || c.category === category || category === 'Community';
    return match && cat;
  }), [campaigns, search, category]);
  const totalRaised = campaigns.reduce((s,c) => s + Number(c.raisedAmount || 0), 0);
  const totalTarget = campaigns.reduce((s,c) => s + Number(c.targetAmount || 0), 0);
  const totalDonors = Object.values(donations).reduce((s,a) => s + a.length, 0);

  const IconFor = ({campaign}) => campaign.icon === 'book' ? <BookOpen/> : campaign.icon === 'leaf' ? <Leaf/> : <Sparkles/>;
  const progress = c => Math.min(100, Number(c.targetAmount) > 0 ? Number(c.raisedAmount || 0)/Number(c.targetAmount)*100 : 0);

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Blocks size={22}/></div><div><b>fundbridge</b><span>WEB3 FUNDRAISING</span></div></div>
      <div className="side-label">WORKSPACE</div>
      {['Explore','My contributions','My campaigns'].map((tab,i)=><button key={tab} className={`nav-item ${activeTab===tab?'active':''}`} onClick={()=>setActiveTab(tab)}>{i===0?<Search size={17}/>:i===1?<HeartHandshake size={17}/>:<CircleDollarSign size={17}/>}<span>{tab}</span>{i===0&&<span className="nav-count">{campaigns.length}</span>}</button>)}
      <div className="side-label side-label-lower">YOUR IMPACT</div>
      <div className="impact-card"><div className="impact-icon"><Sparkles size={18}/></div><b>Small actions,<br/>lasting impact.</b><p>Support ideas that move communities forward.</p><button onClick={()=>{setActiveTab('Explore');document.getElementById('campaigns')?.scrollIntoView({behavior:'smooth'});}}>Explore projects <ChevronRight size={15}/></button></div>
      <div className="sidebar-bottom"><div className="secure"><ShieldCheck size={16}/><span>Transparent by design</span></div><div className="profile"><div className="avatar">{connected ? connected.slice(2,4).toUpperCase() : 'GU'}</div><div className="profile-info"><b>{connected?short(connected):'Guest user'}</b><span>{connected?'Wallet connected':'Demo experience'}</span></div><button aria-label="Connect wallet" onClick={connectWallet}><Wallet size={17}/></button></div></div>
    </aside>

    <main className="main">
      <header className="topbar"><div className="breadcrumbs">Workspace <ChevronRight size={14}/> <b>{activeTab}</b></div><div className="top-actions"><span className={`network-pill ${chainMode?'onchain':''}`}><i/> {chainMode?'Blockchain mode':'Demo environment'}</span><button className="btn-wallet" onClick={connectWallet}><Wallet size={16}/>{connected?short(connected):'Connect wallet'}</button><button className="mobile-menu" aria-label="Menu"><Menu/></button></div></header>
      <div className="content">
        <section className="hero">
          <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot"/> COMMUNITY-POWERED FUNDING</div><h1>Ideas worth funding.<br/><em>Impact worth sharing.</em></h1><p>A more transparent way to bring good ideas to life. Discover projects, back the people behind them, and follow every step of the journey.</p><div className="hero-actions"><button className="btn-primary" onClick={()=>document.getElementById('campaigns')?.scrollIntoView({behavior:'smooth'})}>Explore campaigns <ArrowDownLeft size={17}/></button><button className="btn-secondary" onClick={()=>setModal('create')}><Plus size={17}/> Start a campaign</button></div><div className="hero-proof"><div className="proof-avatars"><span>AK</span><span>MR</span><span>JD</span><span>+</span></div><span>Community first. <b>Built on transparency.</b></span></div></div>
          <div className="hero-art"><div className="art-glow"/><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-center"><Blocks size={52}/><span>TRUST LAYER</span></div><div className="float-card float-top"><span className="float-icon green"><BadgeCheck size={17}/></span><div><b>Every transaction</b><small>Verifiable on-chain</small></div><Check className="float-check" size={17}/></div><div className="float-card float-bottom"><span className="float-icon purple"><HeartHandshake size={18}/></span><div><b>Shared purpose</b><small>Real people. Real impact.</small></div></div><div className="art-tag"><span/> DECENTRALIZED BY DESIGN</div></div>
        </section>

        <section className="stats-grid">
          <div className="stat-card"><div className="stat-top"><span>Total community raised</span><span className="stat-icon mint"><CircleDollarSign size={18}/></span></div><div className="stat-value">{money(totalRaised)}</div><div className="stat-foot"><span className="positive"><ArrowUpRight size={14}/> Live total</span><span>Across listed campaigns</span></div></div>
          <div className="stat-card"><div className="stat-top"><span>Active campaigns</span><span className="stat-icon lilac"><Sparkles size={18}/></span></div><div className="stat-value">{campaigns.filter(c=>c.status==='ACTIVE').length.toString().padStart(2,'0')}</div><div className="stat-foot"><span className="positive"><i className="tiny-dot"/> Open for support</span><span>Find your cause</span></div></div>
          <div className="stat-card"><div className="stat-top"><span>Demo contributions</span><span className="stat-icon peach"><HeartHandshake size={18}/></span></div><div className="stat-value">{totalDonors.toString().padStart(2,'0')}</div><div className="stat-foot"><span>In this browser session</span><span>Demo statistic</span></div></div>
        </section>

        <section className="campaign-section" id="campaigns">
          <div className="section-heading"><div><div className="eyebrow muted">DISCOVER SOMETHING GOOD</div><h2>{activeTab==='Explore'?'Campaigns making a difference':activeTab}</h2><p>Find a cause you care about and help make it happen.</p></div><button className="btn-outline" onClick={()=>setModal('create')}><Plus size={16}/> New campaign</button></div>
          <div className="filter-row"><div className="category-tabs">{categories.map(c=><button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div><label className="search-box"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search campaigns..."/></label></div>
          <div className="campaign-grid">{filtered.map((c,i)=><article className="campaign-card" key={c.id}><div className={`campaign-cover cover-${i%3}`}><div className="cover-orb orb-a"/><div className="cover-orb orb-b"/><div className="cover-symbol"><IconFor campaign={c}/></div><span className="category-tag">{c.category||'Community'}</span><button className="heart-button" title="Support this campaign" onClick={()=>{setSelected(c);setModal('donate')}}><HeartHandshake size={17}/></button></div><div className="campaign-body"><div className="campaign-meta"><span><Clock3 size={14}/>{timeLeft(c.deadline)}</span><span className="status"><i/> {c.status||'ACTIVE'}</span></div><h3>{c.title}</h3><p>{c.description}</p><div className="creator"><div className="creator-avatar">{String(c.creatorAddress||'CB').slice(2,4).toUpperCase()}</div><span>Created by <b>{short(c.creatorAddress||'Community')}</b></span><BadgeCheck size={15} className="verified"/></div><div className="progress-label"><b>{money(c.raisedAmount)}</b><span>of {money(c.targetAmount)}</span></div><div className="progress-track"><div className="progress-fill" style={{width:`${progress(c)}%`}}/></div><div className="card-bottom"><span><b>{progress(c).toFixed(0)}%</b> funded</span><button onClick={()=>{setSelected(c);setModal('detail')}}>View details <ChevronRight size={15}/></button></div></div></article>)}</div>
          {filtered.length===0&&<div className="empty"><Search size={26}/><b>No campaigns found</b><span>Try another search or category.</span><button className="btn-secondary" onClick={()=>{setSearch('');setCategory('All campaigns')}}>Clear filters</button></div>}
        </section>

        <section className="bottom-banner"><div className="banner-icon"><ShieldCheck size={24}/></div><div><b>Transparency should be the standard.</b><p>Blockchain records can make funding activity independently verifiable. This prototype uses demo data until connected to a deployed contract.</p></div><button onClick={()=>setChainMode(v=>!v)}>{chainMode?'Use demo mode':'Enable contract mode'} <ChevronRight size={16}/></button></section>
        <footer><div className="footer-brand"><Blocks size={17}/> fundbridge <span>·</span> Built for a better kind of giving.</div><div className="footer-right"><span><i/> Prototype environment</span><a href="https://ethereum.org/en/developers/docs/" target="_blank" rel="noreferrer">Blockchain docs <ArrowUpRight size={13}/></a></div></footer>
      </div>
    </main>

    {notice&&<div className="toast"><span className="toast-icon"><Check size={16}/></span><span>{notice}</span><button onClick={()=>setNotice('')} aria-label="Dismiss"><X size={16}/></button></div>}

    {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(null)}}><div className="modal"><div className="modal-head"><div><div className="eyebrow muted">{modal==='create'?'START SOMETHING GOOD':modal==='donate'?'BACK THIS CAMPAIGN':'CAMPAIGN OVERVIEW'}</div><h2>{modal==='create'?'Create a campaign':modal==='donate'?'Make a contribution':selected?.title}</h2></div><button className="close-button" onClick={()=>setModal(null)}><X size={19}/></button></div>
      {modal==='create'?<form onSubmit={createCampaign} className="modal-form"><label>Campaign title<input required maxLength="120" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Community coding lab"/></label><label>What are you raising funds for?<textarea required maxLength="3000" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Tell the community about your idea..." rows="4"/></label><div className="form-two"><label>Funding target (ETH)<input required min="0.00000001" step="any" type="number" value={form.targetAmount} onChange={e=>setForm({...form,targetAmount:e.target.value})}/></label><label>Deadline<input required type="datetime-local" value={form.deadline} min={new Date(Date.now()+60000).toISOString().slice(0,16)} onChange={e=>setForm({...form,deadline:e.target.value})}/></label></div><div className="notice-box"><ShieldCheck size={17}/><span>Demo mode stores campaign data in the backend or this browser. On-chain creation requires a deployed and configured contract.</span></div><button className="btn-primary full" disabled={loading}>{loading?'Creating...':'Create campaign'} <ArrowUpRight size={17}/></button></form>:modal==='donate'?<form onSubmit={donate} className="modal-form"><div className="donate-summary"><div className="donate-symbol"><HeartHandshake/></div><div><b>{selected?.title}</b><span>{money(selected?.raisedAmount)} raised of {money(selected?.targetAmount)}</span></div></div><label>Contribution amount (ETH)<input required type="number" min="0.00000001" step="any" value={donateAmount} onChange={e=>setDonateAmount(e.target.value)}/></label><div className="quick-amounts">{['0.01','0.05','0.1','0.25'].map(v=><button type="button" key={v} className={donateAmount===v?'chosen':''} onClick={()=>setDonateAmount(v)}>{v} ETH</button>)}</div><div className="notice-box warning"><CircleDollarSign size={17}/><span>{chainMode&&contractAddress?'This will request a real test-network transaction in MetaMask.':'Demo only: this does not send cryptocurrency or transfer real funds.'}</span></div><button className="btn-primary full" disabled={loading}>{loading?'Processing...':'Confirm contribution'} <ArrowUpRight size={17}/></button></form>:<div className="detail-content"><p>{selected?.description}</p><div className="detail-stats"><div><span>Raised</span><b>{money(selected?.raisedAmount)}</b></div><div><span>Target</span><b>{money(selected?.targetAmount)}</b></div><div><span>Progress</span><b>{progress(selected||{}).toFixed(0)}%</b></div></div><div className="progress-track large"><div className="progress-fill" style={{width:`${progress(selected||{})}%`}}/></div><div className="detail-row"><span>Creator</span><b>{short(selected?.creatorAddress||'Community')}</b></div><div className="detail-row"><span>Deadline</span><b>{selected?.deadline?new Date(selected.deadline).toLocaleString():'—'}</b></div><button className="btn-primary full" onClick={()=>setModal('donate')}>Support this campaign <HeartHandshake size={17}/></button></div>}
    </div></div>}
  </div>;
}

export default App;
