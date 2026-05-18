import { expect } from "chai";
import { ethers } from "hardhat";

describe("SenegalEHR Security Logic", function () {
  async function deployEHRFixture() {
    // This will work once the toolbox is 'forced' in
    const [admin, doctor, patient, stranger] = await ethers.getSigners();


    const SenegalEHR = await ethers.getContractFactory("SenegalEHR");
    const ehr = await SenegalEHR.deploy();
    
    await ehr.waitForDeployment();

    return { ehr, admin, doctor, patient, stranger };
  }

  describe("Access Control", function () {
    it("Should allow Admin to verify a doctor", async function () {
      const { ehr, admin, doctor } = await deployEHRFixture();
      await ehr.connect(admin).addDoctor(doctor.address);
      expect(await ehr.isDoctor(doctor.address)).to.equal(true);
    });

    it("Should REJECT a stranger trying to verify a doctor", async function () {
      const { ehr, doctor, stranger } = await deployEHRFixture();
      await expect(
        ehr.connect(stranger).addDoctor(doctor.address)
      ).to.be.revertedWith("Only admin can verify doctors");
    });
  });

  describe("Medical Records", function () {
    it("Should allow a doctor to add a record ONLY if they have permission", async function () {
      const { ehr, admin, doctor, patient } = await deployEHRFixture();
      await ehr.connect(admin).addDoctor(doctor.address);
      await ehr.connect(patient).grantAccess(doctor.address);
      await ehr.connect(doctor).addRecord(patient.address, "Flu", "Rest", "QmHash123");
      
      const history = await ehr.connect(patient).getHistory(patient.address);
      expect(history[0].diagnosis).to.equal("Flu");
    });
  });
});