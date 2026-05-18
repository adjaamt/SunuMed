// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract SenegalEHR {
    // 1. The Metadata structure
    struct MedicalRecord {
        uint256 time;
        string diagnosis;
        string medications;
        string ipfsHash; 
        address doctor;
    }

    // 2. The Filing Cabinets (Mappings)
    address public admin;
    mapping(address => MedicalRecord[]) private patientHistory;
    mapping(address => bool) public isDoctor;
    mapping(address => mapping(address => bool)) public permission;
    mapping(address => address[]) private patientDoctors;
    
    // 3. The Identity Search (Hashed ID to Wallet)
    mapping(bytes32 => address) public idToPatient;

    constructor() {
        admin = msg.sender; // The person who deploys the contract is the boss
    }

    // Function for the Admin to verify a doctor
    function addDoctor(address _doctor) external {
        require(msg.sender == admin, "Only admin can verify doctors");
        isDoctor[_doctor] = true;
    }

    // Function for the Patient to map their Hashed ID to their wallet
    function registerID(bytes32 _hashedID) external {
        require(idToPatient[_hashedID] == address(0), "ID already registered");
        idToPatient[_hashedID] = msg.sender;
    }

    // Function for the Patient to grant a doctor access
    function grantAccess(address _doctor) external {
        require(isDoctor[_doctor], "Not a verified doctor");
        if (!permission[msg.sender][_doctor]) {
            permission[msg.sender][_doctor] = true;
            patientDoctors[msg.sender].push(_doctor);
        }
    }

    // Function for a doctor to add a new record
    function addRecord(
        address _patient, 
        string memory _diagnosis, 
        string memory _meds, 
        string memory _ipfsHash
    ) external {
        // 1. Security Check: Is the caller a verified doctor?
        require(isDoctor[msg.sender], "Only verified doctors can add records");

        // 2. Security Check: Does this doctor have permission from the patient?
        require(permission[_patient][msg.sender], "Doctor does not have permission");

        // 3. Create the record using our Struct
        MedicalRecord memory newRecord = MedicalRecord({
            time: block.timestamp,
            diagnosis: _diagnosis,
            medications: _meds,
            ipfsHash: _ipfsHash,
            doctor: msg.sender
        });

        // 4. Save it to the patient's history array
        patientHistory[_patient].push(newRecord);
    }

    // Event to create a permanent audit trail for emergencies
    event EmergencyAccessTriggered(address indexed doctor, address indexed patient, uint256 time);

    // Standard View: Only works if permission is TRUE
    function getHistory(address _patient) external view returns (MedicalRecord[] memory) {
        require(permission[_patient][msg.sender] || msg.sender == _patient, "No access");
        return patientHistory[_patient];
    }

    // View function to get the list of authorized doctors for a patient
    function getAuthorizedDoctors(address _patient) external view returns (address[] memory) {
        require(permission[_patient][msg.sender] || msg.sender == _patient, "No access");
        return patientDoctors[_patient];
    }

    // Emergency View: Works for any verified doctor, but alerts the network
    function emergencyView(address _patient) external returns (MedicalRecord[] memory) {
        require(isDoctor[msg.sender], "Only verified doctors can use emergency access");
        
        emit EmergencyAccessTriggered(msg.sender, _patient, block.timestamp);
        
        return patientHistory[_patient];
    }
}
