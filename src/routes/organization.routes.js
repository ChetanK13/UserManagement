const express = require('express');
const OrganizationService = require('../services/organizationService');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All organization routes require authentication
router.use((req, res, next) => authenticateToken(req, res, next));

// Create organization (superadmin only)
router.post('/', async (req, res) => {
  try {
    const result = await OrganizationService.createOrganization(req.body, req);
    res.status(201).json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get all organizations
router.get('/', async (req, res) => {
  try {
    const result = await OrganizationService.getOrganizations(req.query);
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get organization by id
router.get('/:id', async (req, res) => {
  try {
    const result = await OrganizationService.getOrganizationById(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message,
    });
  }
});

// Update organization
router.put('/:id', async (req, res) => {
  try {
    const result = await OrganizationService.updateOrganization(req.params.id, req.body, req);
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message,
    });
  }
});

// Delete organization
router.delete('/:id', async (req, res) => {
  try {
    const result = await OrganizationService.deleteOrganization(req.params.id, req);
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get organization admins
router.get('/:id/admins', async (req, res) => {
  try {
    const result = await OrganizationService.getOrganizationAdmins(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
