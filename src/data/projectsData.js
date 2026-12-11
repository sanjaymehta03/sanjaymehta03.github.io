export const projectsData = [
  {
    id: "project-1",
    title: "TB Study: AftA & AftC Inhibition",
    description: "In-silico inhibition of Mycobacterium tuberculosis arabinosyltransferases (AftA/AftC) using GROMACS MD, MM-GBSA, and fungal natural products (NPA029164).",
    tags: ["GROMACS", "MM-GBSA", "PyMOL"],
    github: "https://github.com/sanjaymehta03",
    image: "./research/afta-structure.png",
    featured: true,
    stars: "TB Research"
  },
  {
    id: "project-2",
    title: "CRAB Dual-Target HTVS (LpxC/MurC)",
    description: "Subtractive proteomics and high-throughput virtual screening of ZINC20, ChEMBL, and DrugBank libraries against Acinetobacter baumannii with Gnina CNN rescoring.",
    tags: ["Gnina CNN", "AutoDock Vina", "ADMET"],
    github: "https://github.com/sanjaymehta03",
    image: "./research/lpxc-docked.png",
    featured: true,
    stars: "AB Study"
  },
  {
    id: "project-3",
    title: "Dual-Target Scoring & ADMET",
    description: "Multi-receptor consensus rescoring pipeline combining physics-based docking with 3D convolutional neural networks and pharmacokinetic radar profiling.",
    tags: ["Deep Learning", "RDKit", "Cheminformatics"],
    github: "https://github.com/sanjaymehta03",
    image: "./research/cnn-vs-vina.png",
    featured: false,
    stars: "ML Rescore"
  },
  {
    id: "project-4",
    title: "MRSA & AlphaGenome Pipelines",
    description: "Automated SMILES-to-SDF conformer generation, PDB target mining, and genomic variant impact analysis for antimicrobial drug discovery.",
    tags: ["Python", "Genomics", "Bioinformatics"],
    github: "https://github.com/sanjaymehta03",
    image: "./research/murc-docked.png",
    featured: true,
    stars: "Pipeline"
  }
];
