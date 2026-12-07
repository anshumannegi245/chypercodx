const mongoose = require('mongoose');

const DEFAULT_CODE = `// ChyperCodx Starter Snippet
export async function handleRequest(req, res) {
  try {
    const payload = req.body;
    return res.status(200).json({ ok: true, data: payload });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
`;

const snippetFlowSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    code: {
      type: String,
      default: DEFAULT_CODE,
    },
    language: {
      type: String,
      default: 'javascript',
      enum: ['javascript', 'typescript', 'python', 'json', 'markdown'],
    },
    flowchart: {
      nodes: {
        type: Array,
        default: [],
      },
      edges: {
        type: Array,
        default: [],
      },
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
    forkedFrom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SnippetFlow',
      default: null,
    },
    forkCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

snippetFlowSchema.index({ title: 'text', tags: 'text' });

module.exports = mongoose.model('SnippetFlow', snippetFlowSchema);
