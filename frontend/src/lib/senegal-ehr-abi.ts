/**
 * Human-readable ABI aligned with `artifacts/contracts/SenegalEHR.sol/SenegalEHR.json`.
 * Keeps imports inside `src/` for TypeScript rootDir compatibility.
 */
export const SENEGAL_EHR_ABI = [
  'constructor()',
  'function admin() view returns (address)',
  'function isDoctor(address) view returns (bool)',
  'function addDoctor(address _doctor)',
  'function getHistory(address _patient) view returns (tuple(uint256 time,string diagnosis,string medications,string ipfsHash,address doctor)[])',
  'function addRecord(address _patient,string _diagnosis,string _meds,string _ipfsHash)',
  'function grantAccess(address _doctor)',
  'function emergencyView(address _patient) returns (tuple(uint256 time,string diagnosis,string medications,string ipfsHash,address doctor)[])',
  'function permission(address patient,address doctor) view returns (bool)',
  'function getAuthorizedDoctors(address _patient) view returns (address[])',
  'event EmergencyAccessTriggered(address indexed doctor,address indexed patient,uint256 time)',
] as const
