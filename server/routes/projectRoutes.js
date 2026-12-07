const express = require('express');
const router = express.Router();
const {
  getPublicProjects,
  getMyProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  forkProject,
} = require('../controllers/projectController');
const { protect, optionalAuth } = require('../middleware/auth');

router.get('/public', getPublicProjects);
router.get('/my', protect, getMyProjects);
router.get('/:id', optionalAuth, getProjectById);
router.post('/', protect, createProject);
router.put('/:id', protect, updateProject);
router.delete('/:id', protect, deleteProject);
router.post('/:id/fork', protect, forkProject);

module.exports = router;
