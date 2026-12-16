# Optional blockchain integration

The Spring Boot backend and React UI run independently in demo mode. This folder provides an educational Solidity contract for actual test-network transactions.

## Run a local blockchain
Terminal 1:
```bash
cd blockchain
npm install
npm run node
```
Hardhat prints local accounts and private keys. These keys are for local development only; never use them for real assets.

Terminal 2:
```bash
cd blockchain
npm run compile
npm run deploy:local
```
Copy the deployed contract address from output.

## Configure the frontend
Create `frontend/.env`:
```env
VITE_CROWDFUNDING_CONTRACT=PASTE_DEPLOYED_CONTRACT_ADDRESS
```
Restart Vite after changing `.env`. Connect MetaMask to the local Hardhat network:
- Network name: Hardhat Local
- RPC URL: `http://127.0.0.1:8545`
- Chain ID: `31337`
- Currency: ETH

Import one of the test-only private keys printed by `npm run node` into MetaMask. Never use a real wallet private key here.

In the frontend, use the “Enable contract mode” control after setting the contract address. The current UI's on-chain transaction calls support create and donate. The backend does not yet verify receipts or synchronize on-chain state; the React UI refreshes backend campaign data, so for a full on-chain read UI, implement contract reads/events or a dedicated backend indexer. The frontend demo campaign IDs are not on-chain campaign IDs, so create a new campaign in contract mode before donating on-chain.

## Contract safety notes
This sample is not audited. Use only a local/test network. The contract uses pull refunds for failed campaigns. Funds are releasable only after the deadline and only if the target was met. Production use requires an independent security audit and additional design review.
