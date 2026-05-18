import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const SenegalEHRModule = buildModule("SenegalEHRModule", (m) => {
  // This deploys the contract
  const ehr = m.contract("SenegalEHR");

  return { ehr };
});

export default SenegalEHRModule;