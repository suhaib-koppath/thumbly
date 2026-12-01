const express = require("express");
const ContactController = require("../controllers/ContactController");

const router = express.Router();

router.post("/", ContactController.createContact);
router.get("/", ContactController.getContacts);
router.get("/primary", ContactController.getPrimaryContact);
router.get("/:id", ContactController.getContactById);
router.put("/:id", ContactController.updateContact);
router.delete("/:id", ContactController.deleteContact);

module.exports = router;