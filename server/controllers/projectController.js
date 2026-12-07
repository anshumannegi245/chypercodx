const mongoose = require('mongoose');
const SnippetFlow = require('../models/SnippetFlow');

const normalizeTags = (tags) => {
  if (!Array.isArray(tags)) return [];
  return [...new Set(tags.map((t) => String(t).trim()).filter(Boolean))];
};

exports.getPublicProjects = async (req, res) => {
  try {
    const { search, tag } = req.query;
    const filter = { isPublic: true };

    if (tag && tag !== 'All') {
      filter.tags = { $regex: new RegExp(`^${tag.trim()}$`, 'i') };
    }

    if (search && search.trim()) {
      const q = search.trim();
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { tags: { $regex: q, $options: 'i' } },
      ];
    }

    const projects = await SnippetFlow.find(filter)
      .populate('author', 'username email')
      .sort({ forkCount: -1, updatedAt: -1 })
      .lean();

    return res.json(projects);
  } catch (error) {
    console.error('getPublicProjects error:', error);
    return res.status(500).json({ message: 'Failed to fetch public projects.' });
  }
};

exports.getMyProjects = async (req, res) => {
  try {
    const projects = await SnippetFlow.find({ author: req.user._id })
      .populate('author', 'username email')
      .populate('forkedFrom', 'title')
      .sort({ updatedAt: -1 })
      .lean();

    return res.json(projects);
  } catch (error) {
    console.error('getMyProjects error:', error);
    return res.status(500).json({ message: 'Failed to fetch your projects.' });
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid project ID.' });
    }

    const project = await SnippetFlow.findById(id)
      .populate('author', 'username email')
      .populate('forkedFrom', 'title')
      .lean();

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const isOwner =
      req.user && project.author && String(project.author._id) === String(req.user._id);

    if (!project.isPublic && !isOwner) {
      return res.status(403).json({ message: 'This project is private.' });
    }

    return res.json(project);
  } catch (error) {
    console.error('getProjectById error:', error);
    return res.status(500).json({ message: 'Failed to load project.' });
  }
};

exports.createProject = async (req, res) => {
  try {
    const { title, description, code, language, flowchart, tags, isPublic } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Project title is required.' });
    }

    const project = await SnippetFlow.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      author: req.user._id,
      code: code !== undefined ? code : undefined,
      language: language || 'javascript',
      flowchart: {
        nodes: Array.isArray(flowchart?.nodes) ? flowchart.nodes : [],
        edges: Array.isArray(flowchart?.edges) ? flowchart.edges : [],
      },
      tags: normalizeTags(tags),
      isPublic: typeof isPublic === 'boolean' ? isPublic : true,
    });

    const populated = await SnippetFlow.findById(project._id).populate(
      'author',
      'username email'
    );
    return res.status(201).json(populated);
  } catch (error) {
    console.error('createProject error:', error);
    return res.status(500).json({ message: 'Failed to create project.' });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid project ID.' });
    }

    const project = await SnippetFlow.findById(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    if (String(project.author) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only edit your own projects.' });
    }

    const { title, description, code, language, flowchart, tags, isPublic } = req.body;

    if (title !== undefined) project.title = title.trim() || project.title;
    if (description !== undefined) project.description = description.trim();
    if (code !== undefined) project.code = code;
    if (language !== undefined) project.language = language;
    if (flowchart !== undefined) {
      project.flowchart = {
        nodes: Array.isArray(flowchart.nodes) ? flowchart.nodes : [],
        edges: Array.isArray(flowchart.edges) ? flowchart.edges : [],
      };
    }
    if (tags !== undefined) project.tags = normalizeTags(tags);
    if (typeof isPublic === 'boolean') project.isPublic = isPublic;

    await project.save();
    const populated = await SnippetFlow.findById(project._id).populate(
      'author',
      'username email'
    );
    return res.json(populated);
  } catch (error) {
    console.error('updateProject error:', error);
    return res.status(500).json({ message: 'Failed to update project.' });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid project ID.' });
    }

    const project = await SnippetFlow.findById(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    if (String(project.author) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only delete your own projects.' });
    }

    await project.deleteOne();
    return res.json({ message: 'Project deleted successfully.' });
  } catch (error) {
    console.error('deleteProject error:', error);
    return res.status(500).json({ message: 'Failed to delete project.' });
  }
};

exports.forkProject = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid project ID.' });
    }

    const source = await SnippetFlow.findById(id);
    if (!source) {
      return res.status(404).json({ message: 'Source project not found.' });
    }

    const isOwner = String(source.author) === String(req.user._id);
    if (!source.isPublic && !isOwner) {
      return res.status(403).json({ message: 'Cannot fork a private project.' });
    }

    const forked = await SnippetFlow.create({
      title: `${source.title} (Fork)`,
      description: source.description,
      author: req.user._id,
      code: source.code,
      language: source.language,
      flowchart: {
        nodes: source.flowchart?.nodes || [],
        edges: source.flowchart?.edges || [],
      },
      tags: source.tags || [],
      isPublic: true,
      forkedFrom: source._id,
    });

    await SnippetFlow.findByIdAndUpdate(source._id, { $inc: { forkCount: 1 } });

    const populated = await SnippetFlow.findById(forked._id)
      .populate('author', 'username email')
      .populate('forkedFrom', 'title');

    return res.status(201).json(populated);
  } catch (error) {
    console.error('forkProject error:', error);
    return res.status(500).json({ message: 'Failed to fork project.' });
  }
};
