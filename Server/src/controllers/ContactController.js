const contactRepository = require("../repositories/contactRepository");


class ContactController {
  constructor() {
    this.createContact = this.createContact.bind(this);
    this.getContacts = this.getContacts.bind(this);
    this.getPrimaryContact = this.getPrimaryContact.bind(this);
    this.getContactById = this.getContactById.bind(this);
    this.updateContact = this.updateContact.bind(this);
    this.deleteContact = this.deleteContact.bind(this);
  }

  // POST /api/contact
  async createContact(req, res) {
    try {
      const contact = await contactRepository.createContact(req.body);
      return res.status(201).json({
        success: true,
        message: "Contact details created successfully",
        data: contact,
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // GET /api/contact
  async getContacts(req, res) {
    try {
      const { isActive } = req.query;
      const contacts = await contactRepository.getAllContacts({ isActive });
      return res.status(200).json({
        success: true,
        count: contacts.length,
        data: contacts,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // GET /api/contact/primary
  async getPrimaryContact(_req, res) {
    try {
      const contact = await contactRepository.getPrimaryContact();
      if (!contact) {
        return res.status(404).json({
          success: false,
          message: "Primary contact details not found",
        });
      }

      return res.status(200).json({
        success: true,
        data: contact,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // GET /api/contact/:id
  async getContactById(req, res) {
    try {
      const { id } = req.params;
      const contact = await contactRepository.getContactById(id);

      if (!contact) {
        return res.status(404).json({
          success: false,
          message: "Contact details not found",
        });
      }

      return res.status(200).json({
        success: true,
        data: contact,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // PUT /api/contact/:id
  async updateContact(req, res) {
    try {
      const { id } = req.params;
      const updatedContact = await contactRepository.updateContactById(
        id,
        req.body
      );

      if (!updatedContact) {
        return res.status(404).json({
          success: false,
          message: "Contact details not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Contact details updated successfully",
        data: updatedContact,
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  // DELETE /api/contact/:id
  async deleteContact(req, res) {
    try {
      const { id } = req.params;
      const deletedContact = await contactRepository.deleteContactById(id);

      if (!deletedContact) {
        return res.status(404).json({
          success: false,
          message: "Contact details not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Contact details deleted successfully",
        data: deletedContact,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = new ContactController();