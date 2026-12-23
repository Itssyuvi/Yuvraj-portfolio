import type { PortfolioSnapshot } from '../types/portfolio.ts';

export const DEFAULT_PORTFOLIO: PortfolioSnapshot = {
  profile: {
    name: 'Yuvraj Yadav',
    title: 'AI & Machine Learning Engineer | Generative AI Developer',
    position: 'B.Tech Computer Science Engineering Student | Aspiring AI/ML Engineer',
    statusLabel: 'Open to AI/ML Opportunities',
    heroHeading: 'Building Intelligence. Engineering the Future.',
    heroSubheading:
      'Exploring Artificial Intelligence, Machine Learning & Generative AI — one real-world project at a time.',
    intro:
      'I am an aspiring AI/ML Engineer passionate about building intelligent applications using Machine Learning, Generative AI, and modern software technologies. I enjoy exploring how AI works, solving practical problems, and transforming ideas into useful applications. I am continuously learning, experimenting, and building projects to strengthen my engineering skills.',
    careerGoal:
      'Become a professional AI/ML Engineer and build practical AI-powered solutions that solve real-world problems.',
    aboutStory:
      'As a B.Tech Computer Science Engineering student, my work sits at the intersection of practical Machine Learning, Generative AI, and modern web engineering. I started by building clean, responsive interfaces with HTML, CSS, JavaScript, and React.js — giving me an appreciation for how people actually interact with software. Today I am deepening my foundations in Python, data analysis, supervised and unsupervised learning, LLMs, LangChain, and Retrieval-Augmented Generation so I can take models out of notebooks and into usable applications.',
    frontendHighlight:
      'Hands-on frontend development experience with HTML, CSS, JavaScript, and React.js to deliver crisp, responsive interfaces for AI-powered applications.',
    email: 'yadavyuvraj915@gmail.com',
    githubUrl: 'https://github.com/Itssyuvi',
    githubUsername: 'Itssyuvi',
    linkedinUrl:
      'https://www.linkedin.com/in/yuvraj-yadav-7ba000301?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    leetcodeUrl: 'https://leetcode.com/u/raj0502/',
    leetcodeUsername: 'raj0502',
    resumeUrl: '',
    resumeFilename: '',
  },
  projects: [
    {
      id: 'credit-card-fraud-detection',
      title: 'Credit Card Fraud Detection',
      category: 'Machine Learning',
      shortSummary:
        'A Machine Learning project designed to identify potentially fraudulent credit card transactions using transaction data and predictive modeling.',
      problemStatement:
        'Financial transaction datasets are heavily skewed toward legitimate payments, making manual rule-based screening error-prone and difficult to scale without flagging normal customer activity.',
      solution:
        'Structured a data preprocessing and predictive modeling workflow in Python to inspect transaction patterns, handle class imbalance carefully, train classification models, and evaluate detection trade-offs.',
      datasetInfo: 'Tabular credit card transaction dataset',
      highlights: [
        'Exploratory data analysis on transaction distributions',
        'Feature scaling and preprocessing pipeline',
        'Supervised classification modeling for anomaly detection',
        'Structured evaluation beyond raw accuracy',
      ],
      technologies: ['Python', 'Machine Learning', 'Scikit-learn', 'Data Processing'],
      imageUrl: '/src/assets/images/project_fraud_detection_1797956053696.jpg',
      githubUrl: '',
      liveDemoUrl: '',
      featured: true,
      published: true,
      sortOrder: 1,
    },
    {
      id: 'phishing-url-detection',
      title: 'Phishing URL Detection',
      category: 'Cybersecurity + Machine Learning',
      shortSummary:
        'A URL classification project that identifies phishing and legitimate URLs using machine learning techniques.',
      problemStatement:
        'Phishing links mimic legitimate domains closely, deceiving users before traditional blocklists have time to react to newly registered malicious URLs.',
      solution:
        'Built a URL-based binary classification workflow using the PhiUSIIL Phishing URL Dataset, combining feature inspection, preprocessing, and systematic model evaluation to separate phishing links from benign ones.',
      datasetInfo: 'PhiUSIIL Phishing URL Dataset',
      highlights: [
        'URL-based classification workflow',
        'Lexical and structural feature analysis',
        'Data preprocessing and cleaning',
        'Model evaluation across test splits',
        'Practical phishing detection pipeline',
      ],
      technologies: ['Python', 'Machine Learning', 'Scikit-learn', 'Data Preprocessing'],
      imageUrl: '/src/assets/images/project_phishing_url_1797956052534.jpg',
      githubUrl: '',
      liveDemoUrl: '',
      featured: true,
      published: true,
      sortOrder: 2,
    },
    {
      id: 'youtube-rag-ai-assistant',
      title: 'YouTube RAG AI Assistant',
      category: 'Generative AI',
      shortSummary:
        'An AI-powered application that allows users to ask questions about YouTube videos and receive answers based on video transcripts.',
      problemStatement:
        'Long-form technical talks and tutorials contain valuable information buried inside hours of video, making quick review and targeted question answering time-consuming.',
      solution:
        'Engineered an end-to-end Retrieval-Augmented Generation app that extracts YouTube transcripts, chunks text, embeds segments into a FAISS vector index using Hugging Face embeddings, and generates grounded answers via Groq LLM inside a Streamlit interface.',
      datasetInfo: 'Live YouTube video transcripts via YouTube Transcript API',
      highlights: [
        'Transcript extraction from video URLs',
        'Recursive text chunking for context windows',
        'Vector embeddings with Hugging Face models',
        'Semantic similarity search via FAISS',
        'Retrieval-Augmented Generation pipeline',
        'AI-generated answers powered by Groq LLM',
      ],
      technologies: [
        'Python',
        'Streamlit',
        'LangChain',
        'FAISS',
        'Hugging Face',
        'Groq LLM',
        'YouTube Transcript API',
      ],
      imageUrl: '/src/assets/images/project_youtube_rag_1797956049921.jpg',
      githubUrl: '',
      liveDemoUrl: '',
      featured: true,
      published: true,
      sortOrder: 3,
    },
    {
      id: 'ai-powered-applications',
      title: 'AI-Powered Applications',
      category: 'AI Application Development',
      shortSummary:
        'Ongoing sandbox for practical AI experiments — chatbots, intelligent assistants, and full-stack LLM integrations connecting Python backends with React interfaces.',
      problemStatement:
        'Moving from isolated AI notebooks to dependable applications requires thoughtful prompting, responsive user interfaces, and reliable API orchestration.',
      solution:
        'Prototyping focused web tools that pair structured LLM workflows with clean React frontends, exploring streaming responses, grounded retrieval, and multimodal media experiments.',
      datasetInfo: 'Iterative experimental prototypes',
      highlights: [
        'Conversational AI and intelligent assistant prototypes',
        'Prompt engineering and structured output design',
        'Connecting React frontends to AI API endpoints',
        'Iterating toward deployable real-world utilities',
      ],
      technologies: ['React.js', 'TypeScript', 'Node.js', 'FastAPI', 'LangChain', 'Prompt Engineering'],
      imageUrl: '/src/assets/images/project_ai_apps_1797956054372.jpg',
      githubUrl: '',
      liveDemoUrl: '',
      featured: false,
      published: true,
      sortOrder: 4,
    },
  ],
  skills: [
    // 1. Programming Languages
    { id: 'prog-python', name: 'Python', category: 'Programming Languages', iconKey: 'python', proficiency: 'Practicing', description: 'Primary language for machine learning pipelines, data processing, and AI apps.', published: true, sortOrder: 1 },
    { id: 'prog-js', name: 'JavaScript', category: 'Programming Languages', iconKey: 'javascript', proficiency: 'Learned', description: 'Interactive frontend development and asynchronous API integration.', published: true, sortOrder: 2 },
    { id: 'prog-cpp', name: 'C++', category: 'Programming Languages', iconKey: 'cplusplus', proficiency: 'Learned', description: 'Core programming fundamentals, problem solving, and data structures.', published: true, sortOrder: 3 },
    { id: 'prog-html5', name: 'HTML5', category: 'Programming Languages', iconKey: 'html5', proficiency: 'Learned', description: 'Semantic document markup and accessible page structure.', published: true, sortOrder: 4 },
    { id: 'prog-css3', name: 'CSS3', category: 'Programming Languages', iconKey: 'css3', proficiency: 'Learned', description: 'Modern responsive layouts with Flexbox, Grid, and smooth styling.', published: true, sortOrder: 5 },

    // 2. AI & Machine Learning
    { id: 'ml-numpy', name: 'NumPy', category: 'AI & Machine Learning', iconKey: 'numpy', proficiency: 'Practicing', description: 'Vectorized numerical computing and array manipulation.', published: true, sortOrder: 1 },
    { id: 'ml-pandas', name: 'Pandas', category: 'AI & Machine Learning', iconKey: 'pandas', proficiency: 'Practicing', description: 'Tabular dataset cleaning, inspection, and preprocessing.', published: true, sortOrder: 2 },
    { id: 'ml-matplotlib', name: 'Matplotlib', category: 'AI & Machine Learning', iconKey: 'matplotlib', proficiency: 'Practicing', description: 'Exploratory plotting and visual model diagnostics.', published: true, sortOrder: 3 },
    { id: 'ml-sklearn', name: 'Scikit-learn', category: 'AI & Machine Learning', iconKey: 'scikitlearn', proficiency: 'Practicing', description: 'Classification, regression, scaling, and evaluation pipelines.', published: true, sortOrder: 4 },
    { id: 'ml-tensorflow', name: 'TensorFlow', category: 'AI & Machine Learning', iconKey: 'tensorflow', proficiency: 'Exploring', description: 'Deep learning fundamentals and neural network training workflows.', published: true, sortOrder: 5 },
    { id: 'ml-pytorch', name: 'PyTorch', category: 'AI & Machine Learning', iconKey: 'pytorch', proficiency: 'Exploring', description: 'Exploring tensors, autograd, and modular neural architectures.', published: true, sortOrder: 6 },
    { id: 'ml-jupyter', name: 'Jupyter Notebook', category: 'AI & Machine Learning', iconKey: 'jupyter', proficiency: 'Learned', description: 'Interactive experiments, EDA notebooks, and reproducible runs.', published: true, sortOrder: 7 },

    // 3. Generative AI
    { id: 'genai-langchain', name: 'LangChain', category: 'Generative AI', iconKey: 'langchain', proficiency: 'Practicing', description: 'Orchestrating chunking, embeddings, retrieval, and prompt chains.', published: true, sortOrder: 1 },
    { id: 'genai-hf', name: 'Hugging Face', category: 'Generative AI', iconKey: 'huggingface', proficiency: 'Practicing', description: 'Open embedding models and transformer ecosystem utilities.', published: true, sortOrder: 2 },
    { id: 'genai-openai', name: 'OpenAI', category: 'Generative AI', iconKey: 'openai', proficiency: 'Exploring', description: 'Exploring LLM APIs, structured outputs, and prompt design.', published: true, sortOrder: 3 },
    { id: 'genai-groq', name: 'Groq', category: 'Generative AI', iconKey: 'groq', proficiency: 'Practicing', description: 'Fast LLM inference used inside the YouTube RAG AI Assistant.', published: true, sortOrder: 4 },
    { id: 'genai-faiss', name: 'FAISS', category: 'Generative AI', iconKey: 'faiss', proficiency: 'Practicing', description: 'Vector similarity indexing for semantic retrieval in RAG apps.', published: true, sortOrder: 5 },
    { id: 'genai-ollama', name: 'Ollama', category: 'Generative AI', iconKey: 'ollama', proficiency: 'Exploring', description: 'Running local open-weight language models for offline experiments.', published: true, sortOrder: 6 },

    // 4. Frontend Development
    { id: 'fe-react', name: 'React.js', category: 'Frontend Development', iconKey: 'react', proficiency: 'Practicing', description: 'Modular component architecture, hooks, and interactive web UIs.', published: true, sortOrder: 1 },
    { id: 'fe-vite', name: 'Vite', category: 'Frontend Development', iconKey: 'vite', proficiency: 'Learned', description: 'Fast frontend tooling and optimized production bundling.', published: true, sortOrder: 2 },
    { id: 'fe-tailwind', name: 'Tailwind CSS', category: 'Frontend Development', iconKey: 'tailwindcss', proficiency: 'Practicing', description: 'Utility-first styling and responsive design systems.', published: true, sortOrder: 3 },
    { id: 'fe-framer', name: 'Framer Motion', category: 'Frontend Development', iconKey: 'framer', proficiency: 'Practicing', description: 'Scroll reveals, layout transitions, and tactile micro-interactions.', published: true, sortOrder: 4 },

    // 5. Backend Development
    { id: 'be-node', name: 'Node.js', category: 'Backend Development', iconKey: 'nodejs', proficiency: 'Practicing', description: 'JavaScript runtime for REST APIs and full-stack tooling.', published: true, sortOrder: 1 },
    { id: 'be-express', name: 'Express.js', category: 'Backend Development', iconKey: 'express', proficiency: 'Practicing', description: 'Validated HTTP endpoints, middleware, and server routing.', published: true, sortOrder: 2 },
    { id: 'be-fastapi', name: 'FastAPI', category: 'Backend Development', iconKey: 'fastapi', proficiency: 'Exploring', description: 'Lightweight Python APIs for serving ML and RAG pipelines.', published: true, sortOrder: 3 },
    { id: 'be-mongodb', name: 'MongoDB', category: 'Backend Development', iconKey: 'mongodb', proficiency: 'Exploring', description: 'Document-oriented database modeling and queries.', published: true, sortOrder: 4 },
    { id: 'be-mongoose', name: 'Mongoose', category: 'Backend Development', iconKey: 'mongoose', proficiency: 'Exploring', description: 'Schema modeling concepts for MongoDB with Node.js.', published: true, sortOrder: 5 },

    // 6. Developer Tools
    { id: 'tool-git', name: 'Git', category: 'Developer Tools', iconKey: 'git', proficiency: 'Learned', description: 'Version control, branching, and clean commit workflows.', published: true, sortOrder: 1 },
    { id: 'tool-github', name: 'GitHub', category: 'Developer Tools', iconKey: 'github', proficiency: 'Learned', description: 'Repository hosting, collaboration, and project documentation.', published: true, sortOrder: 2 },
    { id: 'tool-vscode', name: 'VS Code', category: 'Developer Tools', iconKey: 'vscode', proficiency: 'Learned', description: 'Primary editor for Python, web engineering, and notebooks.', published: true, sortOrder: 3 },
    { id: 'tool-postman', name: 'Postman', category: 'Developer Tools', iconKey: 'postman', proficiency: 'Practicing', description: 'Testing REST endpoints, payloads, and API responses.', published: true, sortOrder: 4 },
    { id: 'tool-colab', name: 'Google Colab', category: 'Developer Tools', iconKey: 'googlecolab', proficiency: 'Learned', description: 'Cloud notebook runtime for ML experiments and training.', published: true, sortOrder: 5 },
    { id: 'tool-docker', name: 'Docker', category: 'Developer Tools', iconKey: 'docker', proficiency: 'Exploring', description: 'Container basics for reproducible AI app deployment.', published: true, sortOrder: 6 },
  ],
  learningUpdates: [
    {
      id: 'learn-rag',
      topic: 'LLM Applications & RAG Pipelines',
      date: '2026-12-10',
      description:
        'Practicing document chunking strategies, Hugging Face embeddings, FAISS vector indexing, and grounded response generation using LangChain and Groq LLM.',
      category: 'Generative AI',
      status: 'Studying',
      resourceUrl: '',
      imageUrl: '',
      published: true,
    },
    {
      id: 'learn-sklearn',
      topic: 'Scikit-learn & Model Evaluation',
      date: '2026-11-24',
      description:
        'Building repeatable preprocessing pipelines and comparing classification metrics on imbalanced tabular datasets such as fraud and phishing detection.',
      category: 'Machine Learning',
      status: 'Studying',
      resourceUrl: '',
      imageUrl: '',
      published: true,
    },
    {
      id: 'learn-data-stack',
      topic: 'NumPy, Pandas & Matplotlib',
      date: '2026-10-18',
      description:
        'Strengthening core Python scientific computing, dataframe wrangling, and exploratory visualization to inspect features before model training.',
      category: 'Data Science',
      status: 'Completed',
      resourceUrl: '',
      imageUrl: '',
      published: true,
    },
    {
      id: 'learn-dl',
      topic: 'Deep Learning & TensorFlow',
      date: '2026-10-05',
      description:
        'Exploring neural network architectures, backpropagation fundamentals, and hands-on model training workflows in TensorFlow.',
      category: 'Deep Learning',
      status: 'Studying',
      resourceUrl: '',
      imageUrl: '',
      published: true,
    },
    {
      id: 'learn-deploy',
      topic: 'Advanced ML, Data Science & Model Deployment',
      date: '2026-09-14',
      description:
        'Studying how to package Python inference pipelines behind FastAPI endpoints and connect them cleanly to React web applications.',
      category: 'ML Engineering',
      status: 'Studying',
      resourceUrl: '',
      imageUrl: '',
      published: true,
    },
  ],
  journey: [
    {
      id: 'journey-1',
      period: 'Foundation',
      title: 'Computer Science & Frontend Craft',
      description:
        'Started my B.Tech in Computer Science Engineering while building responsive web pages with HTML, CSS, JavaScript, and React.js.',
      focus: 'Web Development & C++',
      published: true,
      sortOrder: 1,
    },
    {
      id: 'journey-2',
      period: 'Transition',
      title: 'Python & Practical Machine Learning',
      description:
        'Focused on Python, data processing, and supervised learning workflows — applying classification to real datasets like credit card fraud and phishing URLs.',
      focus: 'Machine Learning & Data',
      published: true,
      sortOrder: 2,
    },
    {
      id: 'journey-3',
      period: 'Current Focus',
      title: 'Generative AI, LLMs & RAG Systems',
      description:
        'Building applications with LangChain, FAISS, Hugging Face embeddings, Groq LLM, and Streamlit while exploring Deep Learning, TensorFlow, and deployment.',
      focus: 'Generative AI & Full-Stack ML',
      published: true,
      sortOrder: 3,
    },
  ],
  education: [
    {
      id: 'edu-btech',
      degree: 'B.Tech in Computer Science Engineering',
      institution: 'KCC Institute of Technology and Management',
      graduationYear: '2024–2028',
      description:
        'Focused on software engineering fundamentals, programming, web development, and building a strong practical foundation in Artificial Intelligence and Machine Learning.',
      coursework: [],
      achievements: [],
      published: true,
      sortOrder: 1,
    },
  ],
  certifications: [],
};
