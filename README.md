# Modelcules 🧬

**3D Molecular Visualization Platform**

Modelcules is a sophisticated web application for visualizing 3D molecular structures from chemical identifiers. Built with React, Three.js, and TypeScript, it offers real-time 3D rendering of molecules with an intelligent multi-database chemical lookup system.

<img width="1512" height="859" alt="Screenshot 2025-07-29 at 1 06 44 AM" src="https://github.com/user-attachments/assets/78a78d73-d576-4461-976d-9910ea615a6a" />

## ✨ Features

### 🔍 **Multi-Database Chemical Lookup**
- **Comprehensive Identifier Support**: IUPAC, CAS numbers, PubChem CIDs, SMILES, InChI, UNII codes, and more
- **Multi-Database Integration**: PubChem API and NCI/CACTUS with intelligent failover
- **Local Database**: Instant lookup for 17 common compounds (water, caffeine, aspirin, glucose, etc.)
- **Smart Caching**: 1-hour TTL with automatic cleanup to minimize API calls
- **Input Validation**: Pre-validation to prevent unnecessary database queries
- **Confidence Scoring**: Quality assessment of lookup results

### 🎨 **3D Visualization Engine**
- **Real-time 3D Rendering**: Powered by Three.js and React Three Fiber
- **CPK Color Scheme**: Standard atomic coloring (C=gray, N=blue, O=red, etc.)
- **Van der Waals Radii**: Scientifically accurate atomic sizes
- **Interactive Controls**: Mouse/touch orbit, zoom, and pan
- **Bond Visualization**: Single, double, and triple bond representation
- **Formula & Molecular Weight**: Worked out from the loaded structure and shown in the viewer
- **Responsive Design**: Adapts to any screen size

### 🧠 **Intelligent Parsing System**
- **Multi-Format Support**: SMILES, InChI, IUPAC names, CAS numbers, PubChem CIDs
- **Fallback Mechanisms**: Automatic fallback from unknown CIDs to SMILES/InChI
- **PubChem Conformers**: 3D coordinates from PubChem records, with a 2D fallback when no conformer exists
- **Offline Fallback**: Built-in coordinates for six common molecules (water, methane, ammonia, carbon dioxide, benzene, ethanol) when PubChem can't be reached

### 🎯 **User Experience**
- **Real-time Auto-population**: Enter any identifier and watch other fields fill automatically
- **Source Tracking**: Visual indicators showing data source (Local/PubChem/NCI CACTUS)
- **Error Handling**: User-friendly error messages with suggestions
- **Loading States**: Smooth loading animations during API calls
- **Responsive UI**: Clean, modern interface with Tailwind CSS
- **History & Favourites**: The last 50 lookups and any starred molecules are kept in `localStorage` and can be restored from the panel

## 🏗️ Architecture

### **Frontend Stack**
```
React 18 + TypeScript
├── Three.js (3D Graphics Engine)
├── React Three Fiber (React Three.js Integration)
├── React Three Drei (3D Components & Helpers)
├── Tailwind CSS (Styling Framework)
└── Vite (Build Tool & Dev Server)
```

### **Project Structure**
```
src/
├── components/           # React Components
│   ├── AtomTooltip.tsx      # Atom information display
│   ├── HistoryFavouritesPanel.tsx # History and favourites tabs
│   ├── InputForm.tsx        # Chemical identifier input form
│   ├── Molecule3DComponent.tsx  # 3D molecule renderer
│   └── MoleculeViewer.tsx   # Main visualization container
├── hooks/               # React hooks
│   ├── useFavourites.ts     # Starred molecules (localStorage)
│   └── useMoleculeHistory.ts # Recent lookups (localStorage, max 50)
├── types/               # TypeScript Definitions
│   └── molecule.ts         # Chemical data structures
├── utils/               # Core Logic
│   ├── identifierLookup.ts # Multi-database lookup system
│   ├── moleculeParser.ts   # Structure loading (PubChem records + offline fallback)
│   ├── moleculeProperties.ts # Formula and molecular weight
│   └── storage.ts          # localStorage helpers for history/favourites
├── App.tsx             # Main application component
└── main.tsx           # Application entry point
```

### **Data Flow Architecture**
```
User Input → Validation → Cache Check → Database Lookup → Structure Parsing → 3D Rendering
     ↓            ↓           ↓             ↓              ↓             ↓
InputForm → identifierLookup → Local DB → PubChem API → moleculeParser → Three.js
                                    ↓
                               NCI/CACTUS API
```

### **Core Systems**

#### **1. Chemical Identifier Lookup (`identifierLookup.ts`)**
- **Multi-Database Architecture**: Hierarchical database priority system
- **Caching Layer**: Map-based cache with TTL and automatic cleanup
- **Validation Engine**: Pre-validation patterns for each identifier type
- **Error Handling**: Graceful degradation with user-friendly messages
- **Confidence Scoring**: Quality assessment based on data completeness

#### **2. Molecular Structure Parser (`moleculeParser.ts`)**
- **PubChem-Backed Parsing**: Resolves identifiers to PubChem CIDs, then loads real structure records
- **3D-First Coordinates**: Uses PubChem 3D conformers when available, with 2D coordinate fallback
- **Cross-Identifier Resolution**: Supports SMILES, InChI, IUPAC names, CAS numbers, and more through CID lookup
- **Explicit Failure Behavior**: Throws parse errors instead of silently substituting an unrelated molecule

#### **3. 3D Rendering Engine (`Molecule3DComponent.tsx`)**
- **Atomic Representation**: Spheres with CPK coloring and van der Waals radii
- **Bond Rendering**: Cylinders representing single/double/triple bonds
- **Molecular Centering**: Automatic centering and scaling
- **Interactive Controls**: Orbit controls for user interaction

## 🚀 Getting Started

### **Prerequisites**
- Node.js 20.19+ (20.x), 22.13+ (22.x), or 24+ (required by Vite 8 and ESLint 10)
- npm or yarn package manager

### **Installation**
```bash
# Clone the repository
git clone https://github.com/djleamen/modelcules.git
cd modelcules

# Install dependencies
npm install

# Start development server
npm run dev
```

### **Usage**
1. **Open the application** in your browser (typically `http://localhost:5173`)
2. **Click the menu button** (top-right) to open the identifier panel
3. **Enter any chemical identifier**:
   - CAS Number: `58-08-2` (caffeine)
   - PubChem CID: `2519` (caffeine)
   - SMILES: `CN1C=NC2=C1C(=O)N(C(=O)N2C)C`
4. **Watch the 3D structure render** automatically
5. **Interact with the molecule**: rotate, zoom, and explore

### **Build for Production**
```bash
npm run build
npm run preview
```

## 📊 Supported Chemical Identifiers

| Identifier Type | Example | Description |
|----------------|---------|-------------|
| **IUPAC Name** | `1,3,7-trimethylpurine-2,6-dione` | Standard chemical nomenclature |
| **CAS Number** | `58-08-2` | Chemical Abstracts Service registry |
| **PubChem CID** | `2519` | PubChem compound identifier |
| **SMILES** | `CN1C=NC2=C1C(=O)N(C(=O)N2C)C` | Simplified molecular input line entry |
| **InChI** | `InChI=1S/C8H10N4O2/c1-10-4-9-6...` | International chemical identifier |
| **UNII** | `3G6A5W338E` | FDA unique ingredient identifier |
| **ChemSpider** | `2424` | Royal Society of Chemistry database |

## 🎯 Current Capabilities

### **Structure Coverage**
- **Database-Driven**: Renders any molecule that PubChem can resolve with coordinate data
- **Large Coverage**: Handles a far broader set of molecules than fixed hand-coded tables
- **Offline Safety Net**: Keeps a small built-in fallback set for common molecules when network lookup fails

### **Database Integration**
- **Local Database**: 17 common compounds for instant lookup
- **PubChem API**: Millions of chemical compounds
- **NCI/CACTUS**: Structure conversion and validation
- **Intelligent Failover**: Automatic fallback between databases

## ⚠️ Current Issues & Limitations

### **Known Issues**
1. **Network Dependency**: External structure retrieval requires PubChem availability
   - Some identifiers may resolve to compounds that do not have coordinate records
   - Offline fallback intentionally covers only common molecules
   
2. **API Rate Limiting**: No rate limiting implemented for external APIs
   - Potential for hitting PubChem/NCI rate limits
   - No retry strategies for failed requests

3. **Browser Compatibility**: Limited testing on older browsers
   - WebGL requirements for 3D rendering
   - Modern JavaScript features may not work on legacy browsers

4. **Performance Issues**: 
   - Large molecules (>100 atoms) may cause rendering lag
   - No Level-of-Detail (LOD) optimization for complex structures

### **UX/UI Limitations**
- Limited keyboard shortcuts
- No full-screen mode for 3D viewer
- No export functionality (screenshots, models)

## 🚧 Future Enhancements

### **High Priority**
- [ ] **Local Structure Generation**: Add openchemlib or RDKit-JS for fully offline parsing/generation
- [ ] **Coordinate Robustness**: Add alternate conformer sources when PubChem lacks 3D records
- [ ] **Export Features**: PNG/SVG export, 3D model download
- [ ] **Performance Optimization**: Level-of-detail rendering for large molecules

### **Medium Priority**
- [ ] **Additional Databases**: ChEMBL, DrugBank, ZINC database integration
- [ ] **Molecular Properties**: Show more than formula and molecular weight
- [ ] **Animation System**: Molecular vibrations, conformational changes
- [ ] **Comparison Mode**: Side-by-side molecule comparison
- [ ] **Mobile Optimization**: Touch-friendly controls and responsive design

### **Low Priority**
- [ ] **Protein Support**: PDB file import and protein visualization
- [ ] **Reaction Visualization**: Chemical reaction animation
- [ ] **Educational Features**: Orbital visualization, electron density maps
- [ ] **Collaborative Features**: Share molecule links, comments
- [ ] **API Development**: REST API for programmatic access

## 🔧 Development

### **Scripts**
```bash
npm run dev      # Start development server
npm run build    # Build for production  
npm run preview  # Preview production build
npm run lint     # Run ESLint
npm test         # Run the unit tests (Vitest)
```

### **Key Technologies**
- **React 18**: Component framework with hooks
- **TypeScript**: Type-safe JavaScript development
- **Three.js**: WebGL-based 3D graphics library
- **Vite**: Fast build tool and development server
- **Tailwind CSS**: Utility-first CSS framework

### **Contributing**
1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **PubChem**: For providing free chemical data API
- **NCI/CACTUS**: For chemical structure conversion services
- **Three.js Community**: For excellent 3D graphics tools
- **React Three Fiber**: For seamless React-Three.js integration
- **Chemical Data Sources**: CAS, ChemSpider, and other chemical databases
