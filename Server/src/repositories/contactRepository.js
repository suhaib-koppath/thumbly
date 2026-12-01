
const ContactInfo = require("../models/ContactInfo");
const { validateObjectId } = require("../utils/ValidateMongoId");

class ContactRepository {
  async createContact(payload) {
    return await ContactInfo.create(payload);
  }

  async getAllContacts({ isActive } = {}) {
    const filter = {};
    if (typeof isActive === "boolean") {
      filter.isActive = isActive;
    } else if (isActive === "true" || isActive === "false") {
      filter.isActive = isActive === "true";
    }

    return await ContactInfo.find(filter).sort({ createdAt: -1 }).lean();
  }

  async getPrimaryContact() {
    return await ContactInfo.findOne({ isActive: true })
      .sort({ createdAt: -1 })
      .lean();
  }

  async getContactById(id) {
    validateObjectId(id, "Contact ID");
    return await ContactInfo.findById(id).lean();
  }

  async updateContactById(id, payload = {}) {
    validateObjectId(id, "Contact ID");

    return await ContactInfo.findByIdAndUpdate(
      id,
      { $set: payload },
      {
        new: true,
        runValidators: true,
      }
    ).lean();
  }

  async deleteContactById(id) {
    validateObjectId(id, "Contact ID");
    return await ContactInfo.findByIdAndDelete(id).lean();
  }
}

module.exports = new ContactRepository();