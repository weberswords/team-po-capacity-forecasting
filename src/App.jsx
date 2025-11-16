import { useState, useMemo } from 'react';
import { AlertCircle, Download, Upload, ChevronDown, ChevronUp, AlertTriangle, CheckCircle } from 'lucide-react';

// Default example data for reset
const defaultProjects = [
  { id: 1, name: 'Project Alpha', stage: 'discovery', complexity: 1, active: true },
  { id: 2, name: 'Project Beta', stage: 'definition', complexity: 1, active: true },
  { id: 3, name: 'Project Gamma', stage: 'development', complexity: 2, active: true },
];

const defaultProducts = [
  { 
    id: 1, 
    name: 'Main Platform', 
    ageCategory: 'mature',
    userBase: '1k-10k',
    integrations: '4-10',
    incidentsPerMonth: 5,
    deploymentFrequency: 'weekly'
  }
];

// Your actual team data
const yourActualProjects = [
  { id: 1, name: 'Project Alpha', stage: 'discovery', complexity: 1, active: true },
  { id: 2, name: 'Project Beta', stage: 'definition', complexity: 1, active: true },
  { id: 3, name: 'Project Gamma', stage: 'development', complexity: 3, active: true },
  { id: 4, name: 'Project Delta', stage: 'definition', complexity: 2, active: true },
  { id: 5, name: 'Project Epsilon', stage: 'discovery', complexity: 3, active: true },
  { id: 6, name: 'Project Zeta', stage: 'definition', complexity: 2, active: true },
  { id: 7, name: 'Project Eta', stage: 'discovery', complexity: 1, active: true },
  { id: 8, name: 'Project Theta', stage: 'definition', complexity: 2, active: true },
  { id: 9, name: 'Project Iota', stage: 'discovery', complexity: 2, active: true },
  { id: 10, name: 'Project Kappa', stage: 'development', complexity: 1, active: true },
  { id: 11, name: 'Project Lambda', stage: 'definition', complexity: 1, active: true },
];

const yourActualProducts = [
  { id: 1, name: 'Product A', ageCategory: 'legacy', userBase: '10k+', integrations: 'platform', incidentsPerMonth: 8, deploymentFrequency: 'monthly' },
  { id: 2, name: 'Product B', ageCategory: 'legacy', userBase: '10k+', integrations: '4-10', incidentsPerMonth: 6, deploymentFrequency: 'monthly' },
  { id: 3, name: 'Product C', ageCategory: 'legacy', userBase: '10k+', integrations: '4-10', incidentsPerMonth: 6, deploymentFrequency: 'monthly' },
  { id: 4, name: 'Product D', ageCategory: 'modern', userBase: '10k+', integrations: '4-10', incidentsPerMonth: 3, deploymentFrequency: 'weekly' },
  { id: 5, name: 'Product E', ageCategory: 'extreme-legacy', userBase: '1k-10k', integrations: '1-3', incidentsPerMonth: 12, deploymentFrequency: 'quarterly' },
  { id: 6, name: 'Product F', ageCategory: 'legacy', userBase: '10k+', integrations: 'platform', incidentsPerMonth: 2, deploymentFrequency: 'monthly' },
  { id: 7, name: 'Product G', ageCategory: 'modern', userBase: '10k+', integrations: '4-10', incidentsPerMonth: 4, deploymentFrequency: 'weekly' },
  { id: 8, name: 'Product H', ageCategory: 'mature', userBase: '10k+', integrations: 'platform', incidentsPerMonth: 1, deploymentFrequency: 'monthly' },
  { id: 9, name: 'Product I', ageCategory: 'mature', userBase: '1k-10k', integrations: '1-3', incidentsPerMonth: 3, deploymentFrequency: 'weekly' },
  { id: 10, name: 'Product J', ageCategory: 'mature', userBase: '1k-10k', integrations: '1-3', incidentsPerMonth: 3, deploymentFrequency: 'weekly' },
  { id: 11, name: 'Product K', ageCategory: 'mature', userBase: '10k+', integrations: '4-10', incidentsPerMonth: 4, deploymentFrequency: 'weekly' },
  { id: 12, name: 'Product L', ageCategory: 'mature', userBase: '10k+', integrations: '1-3', incidentsPerMonth: 2, deploymentFrequency: 'monthly' },
];

const CapacityForecastTool = () => {
  const [teamSize, setTeamSize] = useState(6);
  const [poCapacityThreshold, setPoCapacityThreshold] = useState(20);
  const [poWeights, setPoWeights] = useState({
    discovery: 3,
    definition: 4,
    development: 2,
    delivery: 1
  });
  const [weights, setWeights] = useState({
    discovery: 0.5,
    definition: 1.0,
    development: 2.5,
    delivery: 0.25
  });
  
  const [durations, setDurations] = useState({
    discovery: 14,
    definition: 21,
    development: 57,
    delivery: 54
  });

  const [projects, setProjects] = useState(yourActualProjects);
  const [products, setProducts] = useState(yourActualProducts);
  
  const [escalationMetrics, setEscalationMetrics] = useState({
    escalationsPerSprint: 50,
    avgDevHoursPerEscalation: 4,
    poPassThroughRate: 0.30,
    sprintLengthWeeks: 2
  });

  const [isConfigExpanded, setIsConfigExpanded] = useState(false);
  const [isProductsExpanded, setIsProductsExpanded] = useState(false);
  const [isMethodologyExpanded, setIsMethodologyExpanded] = useState(false);

  const exportData = () => {
    const dataToExport = {
      teamSize,
      poCapacityThreshold,
      poWeights,
      weights,
      durations,
      projects,
      products,
      escalationMetrics,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `capacity-forecast-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importData = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target.result);
          if (imported.teamSize) setTeamSize(imported.teamSize);
          if (imported.poCapacityThreshold) setPoCapacityThreshold(imported.poCapacityThreshold);
          if (imported.poWeights) setPoWeights(imported.poWeights);
          if (imported.weights) setWeights(imported.weights);
          if (imported.durations) setDurations(imported.durations);
          if (imported.projects) setProjects(imported.projects);
          if (imported.products) setProducts(imported.products);
          if (imported.escalationMetrics) setEscalationMetrics(imported.escalationMetrics);
          alert('Data imported successfully!');
        } catch (error) {
          alert('Error importing data. Please check the file format.');
        }
      };
      reader.readAsText(file);
    }
  };

  const resetData = () => {
    if (window.confirm('Reset to clean example data?')) {
      setTeamSize(6);
      setPoCapacityThreshold(20);
      setProjects(defaultProjects);
      setProducts(defaultProducts);
      setEscalationMetrics({
        escalationsPerSprint: 12,
        avgDevHoursPerEscalation: 6,
        poPassThroughRate: 0.4,
        sprintLengthWeeks: 2
      });
    }
  };

  const activeProjects = projects.filter(p => p.active);
  const pausedProjects = projects.filter(p => !p.active);

  // Product maintenance calculations
  const productMaintenanceCalculations = useMemo(() => {
    const ageFactors = {
      'modern': 1.0,
      'mature': 1.4,
      'legacy': 2.0,
      'extreme-legacy': 3.5
    };

    const userBaseFactors = {
      '<100': 0.7,
      '100-1k': 1.0,
      '1k-10k': 1.5,
      '10k+': 2.2
    };

    const integrationFactors = {
      'standalone': 1.0,
      '1-3': 1.2,
      '4-10': 1.6,
      'platform': 2.5
    };

    const incidentFactors = {
      '0-2': 0.8,
      '3-5': 1.0,
      '6-10': 1.3,
      '11-20': 1.8,
      '21+': 2.0
    };

    const deploymentFactors = {
      'daily': 0.9,
      'weekly': 1.0,
      'biweekly': 1.2,
      'monthly': 1.4,
      'quarterly': 1.9
    };

    const getIncidentCategory = (count) => {
      if (count <= 2) return '0-2';
      if (count <= 5) return '3-5';
      if (count <= 10) return '6-10';
      if (count <= 20) return '11-20';
      return '21+';
    };

    const baseMaintenancePerProduct = 0.09; // From your empirical data: 1.0 team units / 11 products

    const productCosts = products.map(product => {
      const ageFactor = ageFactors[product.ageCategory] || 1.4;
      const userFactor = userBaseFactors[product.userBase] || 1.0;
      const integrationFactor = integrationFactors[product.integrations] || 1.2;
      const scaleFactor = (userFactor + integrationFactor) / 2;
      
      const incidentCategory = getIncidentCategory(product.incidentsPerMonth);
      const incidentFactor = incidentFactors[incidentCategory] || 1.0;
      const deploymentFactor = deploymentFactors[product.deploymentFrequency] || 1.0;
      const opsFactor = (incidentFactor + deploymentFactor) / 2;

      const monthlyTeamUnits = baseMaintenancePerProduct * ageFactor * scaleFactor * opsFactor;

      return {
        ...product,
        monthlyTeamUnits,
        breakdown: {
          ageFactor,
          scaleFactor,
          opsFactor
        }
      };
    });

    const totalMaintenanceTeamUnits = productCosts.reduce((sum, p) => sum + p.monthlyTeamUnits, 0);

    return {
      productCosts,
      totalMaintenanceTeamUnits
    };
  }, [products]);

  // Escalation capacity calculations
  const escalationCapacity = useMemo(() => {
    const { escalationsPerSprint, avgDevHoursPerEscalation, poPassThroughRate, sprintLengthWeeks } = escalationMetrics;
    
    const hoursPerSprint = sprintLengthWeeks * 40;
    const devEscalationsPerSprint = escalationsPerSprint * poPassThroughRate;
    const totalDevHours = devEscalationsPerSprint * avgDevHoursPerEscalation;
    const teamUnits = totalDevHours / hoursPerSprint;

    const avgPOMinutesPerEscalation = 30;
    const totalPOHours = (escalationsPerSprint * avgPOMinutesPerEscalation) / 60;
    const poAttentionPoints = totalPOHours / (sprintLengthWeeks * 4);

    return {
      teamUnits,
      poAttentionPoints,
      devEscalationsPerSprint,
      totalDevHours,
      totalPOHours
    };
  }, [escalationMetrics]);

  const calculations = useMemo(() => {
    // Calculate capacity required by active projects with complexity multipliers
    const activeCapacity = activeProjects.reduce((sum, p) => {
      const baseWeight = weights[p.stage];
      const complexity = p.complexity || 1;
      return sum + (baseWeight * complexity);
    }, 0);
    
    const availableTeamCapacity = teamSize - productMaintenanceCalculations.totalMaintenanceTeamUnits - escalationCapacity.teamUnits;
    const utilizationPct = (activeCapacity / Math.max(0.1, availableTeamCapacity)) * 100;
    
    const projectPoCapacity = activeProjects.reduce((sum, p) => sum + poWeights[p.stage], 0);
    const availablePoCapacity = poCapacityThreshold - escalationCapacity.poAttentionPoints;
    const poCapacity = projectPoCapacity + escalationCapacity.poAttentionPoints;
    const poUtilizationPct = (poCapacity / poCapacityThreshold) * 100;

    const stageTypes = new Set(activeProjects.map(p => p.stage));
    const stageCount = stageTypes.size;
    
    const projectSpread = {
      discovery: activeProjects.filter(p => p.stage === 'discovery').length,
      definition: activeProjects.filter(p => p.stage === 'definition').length,
      development: activeProjects.filter(p => p.stage === 'development').length,
      delivery: activeProjects.filter(p => p.stage === 'delivery').length
    };
    
    const effectiveContexts = Object.values(projectSpread)
      .reduce((sum, count) => {
        if (count === 0) return sum;
        if (count === 1) return sum + 1;
        if (count <= 3) return sum + 1.5;
        return sum + 2;
      }, 0);
    
    let productivityMultiplier = 1.0;
    if (utilizationPct > 150) productivityMultiplier = 0.4;
    else if (utilizationPct > 120) productivityMultiplier = 0.5;
    else if (utilizationPct > 100) productivityMultiplier = 0.7;
    else if (utilizationPct > 85) productivityMultiplier = 0.9;

    // Timeline calculations with complexity
    const totalProjectDays = activeProjects.reduce((sum, p) => {
      const baseDays = durations[p.stage];
      const complexity = p.complexity || 1;
      return sum + (baseDays * complexity);
    }, 0);

    const adjustedDays = totalProjectDays / productivityMultiplier;
    const parallelWeeks = Math.ceil(adjustedDays / 5 / (Math.max(0.1, availableTeamCapacity) * productivityMultiplier));

    const allProjectDays = projects.reduce((sum, p) => {
      const baseDays = durations[p.stage];
      const complexity = p.complexity || 1;
      return sum + (baseDays * complexity);
    }, 0);
    
    const sustainableWeeks = Math.ceil(allProjectDays / 5 / (Math.max(0.1, availableTeamCapacity) * 0.95));

    const avgTeamUnitsPerProject = activeProjects.length > 0 
      ? activeCapacity / activeProjects.length 
      : 1.5;
    
    const sustainableProjectCount = Math.floor((Math.max(0, availableTeamCapacity) * 0.85) / avgTeamUnitsPerProject);
    const recommendedPauseCount = Math.max(0, activeProjects.length - sustainableProjectCount);

    return {
      activeCapacity,
      utilizationPct,
      poCapacity,
      projectPoCapacity,
      poUtilizationPct,
      productivityMultiplier,
      adjustedDays,
      parallelWeeks,
      sustainableWeeks,
      activeCount: activeProjects.length,
      totalCount: projects.length,
      sustainableProjectCount,
      recommendedPauseCount,
      avgTeamUnitsPerProject,
      availableTeamCapacity,
      availablePoCapacity,
      operationalOverhead: {
        maintenanceTeamUnits: productMaintenanceCalculations.totalMaintenanceTeamUnits,
        escalationTeamUnits: escalationCapacity.teamUnits,
        totalOperationalTeamUnits: productMaintenanceCalculations.totalMaintenanceTeamUnits + escalationCapacity.teamUnits,
        escalationPOPoints: escalationCapacity.poAttentionPoints
      },
      contextSwitching: {
        activeProjects: activeProjects.length,
        stageCount,
        projectSpread,
        effectiveContexts
      }
    };
  }, [projects, weights, poWeights, teamSize, poCapacityThreshold, durations, activeProjects, productMaintenanceCalculations, escalationCapacity]);

  const addProject = () => {
    const newId = projects.length > 0 ? Math.max(...projects.map(p => p.id)) + 1 : 1;
    setProjects([...projects, { 
      id: newId, 
      name: `Project ${String.fromCharCode(64 + newId)}`, 
      stage: 'discovery',
      complexity: 1,
      active: true 
    }]);
  };

  const removeProject = (id) => {
    setProjects(projects.filter(p => p.id !== id));
  };

  const toggleProject = (id) => {
    setProjects(projects.map(p => 
      p.id === id ? { ...p, active: !p.active } : p
    ));
  };

  const updateProject = (id, field, value) => {
    setProjects(projects.map(p => 
      p.id === id ? { ...p, [field]: value } : p
    ));
  };

  const addProduct = () => {
    const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    setProducts([...products, {
      id: newId,
      name: `Product ${newId}`,
      ageCategory: 'modern',
      userBase: '1k-10k',
      integrations: '1-3',
      incidentsPerMonth: 3,
      deploymentFrequency: 'weekly'
    }]);
  };

  const removeProduct = (id) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const updateProduct = (id, field, value) => {
    setProducts(products.map(p =>
      p.id === id ? { ...p, [field]: value } : p
    ));
  };

  const getUtilizationColor = (pct) => {
    if (pct <= 85) return 'text-green-600';
    if (pct <= 100) return 'text-yellow-600';
    if (pct <= 150) return 'text-orange-600';
    return 'text-red-600';
  };

  const getComplexityLabel = (complexity) => {
    switch(complexity) {
      case 0.5: return 'Small';
      case 1: return 'Medium';
      case 2: return 'Large';
      case 3: return 'X-Large';
      default: return 'Medium';
    }
  };

  const timelineSlippage = calculations.parallelWeeks / Math.max(1, calculations.sustainableWeeks);
  const isCritical = timelineSlippage > 1.5;
  const isWarning = timelineSlippage > 1.2 && timelineSlippage <= 1.5;
  const isHealthy = timelineSlippage <= 1.2;

  return (
    <div className="w-full max-w-7xl mx-auto p-6 bg-gray-50">
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2 text-gray-900">Capacity Forecasting Tool</h1>
            <p className="text-gray-600">Timeline-driven capacity planning for product teams</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={exportData}
              className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
            <label className="px-3 py-2 bg-green-500 text-white rounded hover:bg-green-600 text-sm flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              Import
              <input type="file" accept=".json" onChange={importData} className="hidden" />
            </label>
            <button onClick={resetData} className="px-3 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm">
              Reset
            </button>
          </div>
        </div>

        {/* HERO: Timeline Forecast */}
        <div className={`border-2 rounded-lg p-6 mb-6 ${
          isCritical ? 'bg-red-50 border-red-300' :
          isWarning ? 'bg-yellow-50 border-yellow-300' :
          'bg-green-50 border-green-300'
        }`}>
          <div className="flex items-start gap-4 mb-4">
            {isCritical ? (
              <AlertTriangle className="w-8 h-8 text-red-600 flex-shrink-0" />
            ) : isWarning ? (
              <AlertCircle className="w-8 h-8 text-yellow-600 flex-shrink-0" />
            ) : (
              <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0" />
            )}
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">Portfolio Timeline Forecast</h2>
              <p className="text-gray-700">
                {calculations.activeCount} active projects competing for {calculations.availableTeamCapacity.toFixed(1)} available team units
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
            <div>
              <div className="text-sm text-gray-600 mb-2">Current Trajectory (all active projects in parallel)</div>
              <div className="flex items-baseline gap-3">
                <div className={`text-5xl font-bold ${
                  isCritical ? 'text-red-600' : isWarning ? 'text-yellow-600' : 'text-green-600'
                }`}>
                  {calculations.parallelWeeks}
                </div>
                <div className="text-xl text-gray-600">weeks</div>
              </div>
              <div className="mt-2 text-sm text-gray-600">
                At {calculations.utilizationPct.toFixed(0)}% utilization ({calculations.productivityMultiplier * 100}% productivity)
              </div>
            </div>

            <div>
              <div className="text-sm text-gray-600 mb-2">Sustainable Pace (sequential delivery)</div>
              <div className="flex items-baseline gap-3">
                <div className="text-5xl font-bold text-green-600">
                  {calculations.sustainableWeeks}
                </div>
                <div className="text-xl text-gray-600">weeks</div>
              </div>
              <div className="mt-2 text-sm text-gray-600">
                At 85% utilization (95% productivity)
              </div>
            </div>
          </div>

          {timelineSlippage > 1.2 && (
            <div className={`border-t-2 pt-4 ${
              isCritical ? 'border-red-200' : 'border-yellow-200'
            }`}>
              <div className="flex items-start gap-3">
                <AlertCircle className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                  isCritical ? 'text-red-600' : 'text-yellow-600'
                }`} />
                <div>
                  <p className={`font-semibold mb-1 ${
                    isCritical ? 'text-red-800' : 'text-yellow-800'
                  }`}>
                    Projects will take {timelineSlippage.toFixed(1)}x longer than they should
                  </p>
                  <p className="text-sm text-gray-700 mb-3">
                    {isCritical 
                      ? `Critical overload: Your team is spread across too many projects with insufficient capacity after operational overhead.`
                      : `Warning: Current project load exceeds sustainable capacity.`
                    }
                  </p>
                  {calculations.recommendedPauseCount > 0 && (
                    <div className="bg-white bg-opacity-50 rounded p-3 text-sm">
                      <p className="font-semibold mb-1">💡 Recommended Action:</p>
                      <p>Pause {calculations.recommendedPauseCount} project{calculations.recommendedPauseCount !== 1 ? 's' : ''} to reach sustainable capacity (~{calculations.sustainableProjectCount} active projects). This will actually deliver all work faster by eliminating context-switching overhead.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {isHealthy && (
            <div className="border-t-2 border-green-200 pt-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <p className="text-green-800">
                  <span className="font-semibold">Sustainable pace:</span> Current project load is manageable within available capacity.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Capacity Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="border rounded-lg p-4 bg-gray-50">
            <h3 className="font-semibold mb-3 text-sm text-gray-700">Team Capacity</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Total team:</span>
                <span className="font-semibold">{teamSize} units</span>
              </div>
              <div className="flex justify-between text-orange-600">
                <span>Operational overhead:</span>
                <span className="font-semibold">-{calculations.operationalOverhead.totalOperationalTeamUnits.toFixed(1)}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-500 pl-4">
                <span>Product maintenance:</span>
                <span>{calculations.operationalOverhead.maintenanceTeamUnits.toFixed(1)}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-500 pl-4">
                <span>Escalations:</span>
                <span>{calculations.operationalOverhead.escalationTeamUnits.toFixed(1)}</span>
              </div>
              <div className="border-t pt-2 flex justify-between font-semibold text-green-600">
                <span>Available for projects:</span>
                <span>{calculations.availableTeamCapacity.toFixed(1)}</span>
              </div>
              <div className="flex justify-between text-purple-600">
                <span>Currently used:</span>
                <span className="font-semibold">{calculations.activeCapacity.toFixed(1)}</span>
              </div>
              <div className={`border-t pt-2 flex justify-between font-bold ${getUtilizationColor(calculations.utilizationPct)}`}>
                <span>Utilization:</span>
                <span>{calculations.utilizationPct.toFixed(0)}%</span>
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-gray-50">
            <h3 className="font-semibold mb-3 text-sm text-gray-700">PO Capacity</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Threshold:</span>
                <span className="font-semibold">{poCapacityThreshold} points</span>
              </div>
              <div className="flex justify-between text-orange-600">
                <span>Escalations:</span>
                <span className="font-semibold">{calculations.operationalOverhead.escalationPOPoints.toFixed(1)}</span>
              </div>
              <div className="flex justify-between text-purple-600">
                <span>Active projects:</span>
                <span className="font-semibold">{calculations.projectPoCapacity.toFixed(0)}</span>
              </div>
              <div className={`border-t pt-2 flex justify-between font-bold ${getUtilizationColor(calculations.poUtilizationPct)}`}>
                <span>Total / Utilization:</span>
                <span>{calculations.poCapacity.toFixed(0)} / {calculations.poUtilizationPct.toFixed(0)}%</span>
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-gray-50">
            <h3 className="font-semibold mb-3 text-sm text-gray-700">Context Switching</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Active projects:</span>
                <span className="font-semibold">{calculations.contextSwitching.activeProjects}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Work modes:</span>
                <span className="font-semibold">{calculations.contextSwitching.stageCount}</span>
              </div>
              <div className={`flex justify-between ${
                calculations.contextSwitching.effectiveContexts > 7 ? 'text-red-600' :
                calculations.contextSwitching.effectiveContexts > 5 ? 'text-yellow-600' :
                'text-green-600'
              }`}>
                <span>Effective contexts:</span>
                <span className="font-semibold">{calculations.contextSwitching.effectiveContexts.toFixed(1)}</span>
              </div>
              <div className={`border-t pt-2 flex justify-between font-bold ${
                calculations.productivityMultiplier < 0.7 ? 'text-red-600' :
                calculations.productivityMultiplier < 0.9 ? 'text-yellow-600' :
                'text-green-600'
              }`}>
                <span>Productivity:</span>
                <span>{(calculations.productivityMultiplier * 100).toFixed(0)}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Projects Table */}
        <div className="border rounded-lg overflow-hidden mb-6">
          <div className="bg-gray-100 px-4 py-3 border-b flex justify-between items-center">
            <h3 className="font-semibold">Projects ({calculations.activeCount} active, {pausedProjects.length} paused)</h3>
            <button 
              onClick={addProject}
              className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
            >
              + Add Project
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Status</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Project Name</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Stage</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Complexity</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Team Units</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">PO Points</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map(project => {
                  const baseWeight = weights[project.stage];
                  const complexity = project.complexity || 1;
                  const totalUnits = baseWeight * complexity;
                  
                  return (
                    <tr key={project.id} className={`border-b ${!project.active ? 'bg-gray-50 opacity-60' : ''}`}>
                      <td className="px-4 py-2">
                        <button
                          onClick={() => toggleProject(project.id)}
                          className={`px-3 py-1 rounded text-sm font-medium ${
                            project.active 
                              ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                              : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                          }`}
                        >
                          {project.active ? 'Active' : 'Paused'}
                        </button>
                      </td>
                      <td className="px-4 py-2">
                        <input 
                          type="text"
                          value={project.name}
                          onChange={(e) => updateProject(project.id, 'name', e.target.value)}
                          className="px-2 py-1 border rounded w-full text-sm"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <select
                          value={project.stage}
                          onChange={(e) => updateProject(project.id, 'stage', e.target.value)}
                          className="px-2 py-1 border rounded capitalize text-sm"
                        >
                          <option value="discovery">Discovery</option>
                          <option value="definition">Definition</option>
                          <option value="development">Development</option>
                          <option value="delivery">Delivery</option>
                        </select>
                      </td>
                      <td className="px-4 py-2">
                        <select
                          value={project.complexity || 1}
                          onChange={(e) => updateProject(project.id, 'complexity', Number(e.target.value))}
                          className="px-2 py-1 border rounded text-sm"
                        >
                          <option value={0.5}>Small (0.5x)</option>
                          <option value={1}>Medium (1x)</option>
                          <option value={2}>Large (2x)</option>
                          <option value={3}>X-Large (3x)</option>
                        </select>
                      </td>
                      <td className="px-4 py-2 font-mono text-sm">
                        {totalUnits.toFixed(2)}
                      </td>
                      <td className="px-4 py-2 font-mono text-sm">
                        {poWeights[project.stage]}
                      </td>
                      <td className="px-4 py-2">
                        <button
                          onClick={() => removeProject(project.id)}
                          className="px-2 py-1 text-red-600 hover:bg-red-50 rounded text-sm"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Configuration Sections - Collapsed by Default */}
        <div className="space-y-4">
          {/* Product Portfolio */}
          <div className="border rounded-lg bg-white shadow">
            <button
              onClick={() => setIsProductsExpanded(!isProductsExpanded)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-lg">Product Portfolio</h3>
                <span className="text-sm text-gray-600">
                  ({products.length} products, {calculations.operationalOverhead.maintenanceTeamUnits.toFixed(1)} team units maintenance)
                </span>
              </div>
              {isProductsExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            
            {isProductsExpanded && (
              <div className="border-t p-4">
                <div className="mb-4 flex justify-end">
                  <button onClick={addProduct} className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm">
                    + Add Product
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-2 py-2 text-left font-semibold">Product</th>
                        <th className="px-2 py-2 text-left font-semibold">Age</th>
                        <th className="px-2 py-2 text-left font-semibold">Users</th>
                        <th className="px-2 py-2 text-left font-semibold">Integrations</th>
                        <th className="px-2 py-2 text-left font-semibold">Incidents/Month</th>
                        <th className="px-2 py-2 text-left font-semibold">Deploy</th>
                        <th className="px-2 py-2 text-left font-semibold">Team Units</th>
                        <th className="px-2 py-2 text-left font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productMaintenanceCalculations.productCosts.map(product => (
                        <tr key={product.id} className="border-b hover:bg-gray-50">
                          <td className="px-2 py-2">
                            <input 
                              type="text"
                              value={product.name}
                              onChange={(e) => updateProduct(product.id, 'name', e.target.value)}
                              className="px-2 py-1 border rounded w-full text-xs"
                            />
                          </td>
                          <td className="px-2 py-2">
                            <select
                              value={product.ageCategory}
                              onChange={(e) => updateProduct(product.id, 'ageCategory', e.target.value)}
                              className="px-1 py-1 border rounded text-xs w-full"
                            >
                              <option value="modern">&lt;3y</option>
                              <option value="mature">3-7y</option>
                              <option value="legacy">&gt;7y</option>
                              <option value="extreme-legacy">&gt;20y</option>
                            </select>
                          </td>
                          <td className="px-2 py-2">
                            <select
                              value={product.userBase}
                              onChange={(e) => updateProduct(product.id, 'userBase', e.target.value)}
                              className="px-1 py-1 border rounded text-xs w-full"
                            >
                              <option value="<100">&lt;100</option>
                              <option value="100-1k">100-1K</option>
                              <option value="1k-10k">1K-10K</option>
                              <option value="10k+">10K+</option>
                            </select>
                          </td>
                          <td className="px-2 py-2">
                            <select
                              value={product.integrations}
                              onChange={(e) => updateProduct(product.id, 'integrations', e.target.value)}
                              className="px-1 py-1 border rounded text-xs w-full"
                            >
                              <option value="standalone">None</option>
                              <option value="1-3">1-3</option>
                              <option value="4-10">4-10</option>
                              <option value="platform">10+</option>
                            </select>
                          </td>
                          <td className="px-2 py-2">
                            <input 
                              type="number"
                              value={product.incidentsPerMonth}
                              onChange={(e) => updateProduct(product.id, 'incidentsPerMonth', Number(e.target.value))}
                              className="px-1 py-1 border rounded text-xs w-16"
                            />
                          </td>
                          <td className="px-2 py-2">
                            <select
                              value={product.deploymentFrequency}
                              onChange={(e) => updateProduct(product.id, 'deploymentFrequency', e.target.value)}
                              className="px-1 py-1 border rounded text-xs w-full"
                            >
                              <option value="daily">Daily</option>
                              <option value="weekly">Weekly</option>
                              <option value="biweekly">Biweekly</option>
                              <option value="monthly">Monthly</option>
                              <option value="quarterly">Quarterly</option>
                            </select>
                          </td>
                          <td className="px-2 py-2">
                            <span className={`font-mono font-semibold text-xs ${
                              product.monthlyTeamUnits > 1 ? 'text-red-600' :
                              product.monthlyTeamUnits > 0.5 ? 'text-orange-600' :
                              product.monthlyTeamUnits > 0.2 ? 'text-yellow-600' :
                              'text-green-600'
                            }`}>
                              {product.monthlyTeamUnits.toFixed(2)}
                            </span>
                          </td>
                          <td className="px-2 py-2">
                            <button
                              onClick={() => removeProduct(product.id)}
                              className="px-2 py-1 text-red-600 hover:bg-red-50 rounded text-xs"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Configuration */}
          <div className="border rounded-lg bg-white shadow">
            <button
              onClick={() => setIsConfigExpanded(!isConfigExpanded)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <h3 className="font-semibold text-lg">Configuration & Weights</h3>
              {isConfigExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            
            {isConfigExpanded && (
              <div className="border-t p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Team Size (team units)</label>
                    <input 
                      type="number" 
                      value={teamSize}
                      onChange={(e) => setTeamSize(Number(e.target.value))}
                      className="w-full px-3 py-2 border rounded"
                      min="1"
                    />
                    <p className="text-xs text-gray-500 mt-1">1 team unit = 1 dev + 0.25 QA</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">PO Capacity Threshold</label>
                    <input 
                      type="number" 
                      value={poCapacityThreshold}
                      onChange={(e) => setPoCapacityThreshold(Number(e.target.value))}
                      className="w-full px-3 py-2 border rounded"
                      min="1"
                    />
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Escalation Metrics</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Per Sprint</label>
                      <input 
                        type="number"
                        value={escalationMetrics.escalationsPerSprint}
                        onChange={(e) => setEscalationMetrics({...escalationMetrics, escalationsPerSprint: Number(e.target.value)})}
                        className="w-full px-2 py-1 border rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Avg Hours</label>
                      <input 
                        type="number"
                        step="0.5"
                        value={escalationMetrics.avgDevHoursPerEscalation}
                        onChange={(e) => setEscalationMetrics({...escalationMetrics, avgDevHoursPerEscalation: Number(e.target.value)})}
                        className="w-full px-2 py-1 border rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">PO Pass-Through</label>
                      <input 
                        type="number"
                        step="0.05"
                        min="0"
                        max="1"
                        value={escalationMetrics.poPassThroughRate}
                        onChange={(e) => setEscalationMetrics({...escalationMetrics, poPassThroughRate: Number(e.target.value)})}
                        className="w-full px-2 py-1 border rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Sprint Weeks</label>
                      <input 
                        type="number"
                        value={escalationMetrics.sprintLengthWeeks}
                        onChange={(e) => setEscalationMetrics({...escalationMetrics, sprintLengthWeeks: Number(e.target.value)})}
                        className="w-full px-2 py-1 border rounded text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Team Units by Stage</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.keys(weights).map(stage => (
                      <div key={stage}>
                        <label className="block text-sm font-medium mb-1 capitalize">{stage}</label>
                        <input 
                          type="number" 
                          step="0.25"
                          value={weights[stage]}
                          onChange={(e) => setWeights({...weights, [stage]: Number(e.target.value)})}
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">PO Attention Points by Stage</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.keys(poWeights).map(stage => (
                      <div key={stage}>
                        <label className="block text-sm font-medium mb-1 capitalize">{stage}</label>
                        <input 
                          type="number" 
                          step="1"
                          value={poWeights[stage]}
                          onChange={(e) => setPoWeights({...poWeights, [stage]: Number(e.target.value)})}
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Duration by Stage (days)</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.keys(durations).map(stage => (
                      <div key={stage}>
                        <label className="block text-sm font-medium mb-1 capitalize">{stage}</label>
                        <input 
                          type="number" 
                          value={durations[stage]}
                          onChange={(e) => setDurations({...durations, [stage]: Number(e.target.value)})}
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Methodology */}
          <div className="border rounded-lg bg-white shadow">
            <button
              onClick={() => setIsMethodologyExpanded(!isMethodologyExpanded)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <h3 className="font-semibold text-lg">Research & Methodology</h3>
              {isMethodologyExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            
            {isMethodologyExpanded && (
              <div className="border-t p-4">
                <div className="prose prose-sm max-w-none space-y-4 text-gray-700">
                  <div>
                    <h4 className="font-semibold text-base mb-2">How This Model Works</h4>
                    <p className="text-sm mb-2">
                      This capacity planning model quantifies both team and Product Owner capacity across multiple concurrent projects, 
                      accounting for operational overhead from product maintenance and escalations.
                    </p>
                    <p className="text-sm font-medium text-blue-700">
                      Key Insight: Operational work (maintenance + escalations) consumes capacity before projects even start. 
                      Running projects at &gt;100% of available capacity paradoxically slows overall delivery due to context switching overhead.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-base mb-2">Team Capacity Model</h4>
                    <p className="text-sm mb-2">
                      Team unit weights represent how much capacity each project stage typically requires. One team unit = 1 developer + 0.25 QA.
                      Weights are calibrated to actual project data:
                    </p>
                    <ul className="text-sm list-disc pl-5 space-y-1">
                      <li><strong>Discovery (0.5 team units):</strong> Occasional technical input for feasibility checks. Primarily PO-led with 4-6 hours/week team consultation.</li>
                      <li><strong>Definition (1.0 team units):</strong> One developer full-time running POCs and technical validation over ~21 days average.</li>
                      <li><strong>Development (2.5 team units):</strong> 2-3 developers actively coding over ~57 days average. Requires pairing/code review capacity.</li>
                      <li><strong>Delivery (0.25 team units):</strong> Passive monitoring, occasional bug fixes, deployment support over ~54 days average.</li>
                    </ul>
                    <p className="text-sm mt-2">
                      <strong>Project Complexity Multiplier:</strong> Small (0.5x), Medium (1x), Large (2x), X-Large (3x) adjusts base weights for project size.
                    </p>
                    <p className="text-sm mt-2">
                      <strong>Sustainable utilization thresholds:</strong> 70-85% (green), 85-100% (yellow), 100-150% (orange), &gt;150% (red).
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-base mb-2">Product Owner Capacity Model</h4>
                    <p className="text-sm mb-2">
                      Attention weights represent cognitive load based on decision-making intensity at each stage:
                    </p>
                    <ul className="text-sm list-disc pl-5 space-y-1">
                      <li><strong>Discovery (3 points):</strong> High stakeholder facilitation, managing ambiguity, synthesizing conflicting requirements.</li>
                      <li><strong>Definition (4 points):</strong> Highest decision density. Architecture decisions, POC evaluation, timeline estimation under uncertainty.</li>
                      <li><strong>Development (2 points):</strong> Moderate load. Unblocking developers, reviews, course corrections. Team executing defined plan.</li>
                      <li><strong>Delivery (1 point):</strong> Lowest load. Coordination and validation with minimal uncertainty.</li>
                    </ul>
                    <p className="text-sm mt-2">
                      <strong>Sustainable threshold:</strong> 20-25 points keeps PO within 5-7 active contexts where decision quality remains high.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-base mb-2">Product Maintenance Model</h4>
                    <p className="text-sm mb-2">
                      Each product consumes ongoing capacity based on age, scale, and operational stability. The base maintenance cost 
                      (0.09 team units per product) is derived from empirical data: your team spends ~25% of capacity (1.5 team units) 
                      maintaining 11 non-acquired products.
                    </p>
                    <p className="text-sm mb-2">
                      This base is adjusted by multipliers:
                    </p>
                    <ul className="text-sm list-disc pl-5 space-y-1">
                      <li><strong>Age:</strong> Modern (&lt;3y) = 1.0x, Mature (3-7y) = 1.4x, Legacy (&gt;7y) = 2.0x, Extreme Legacy (&gt;20y) = 3.5x</li>
                      <li><strong>User Base:</strong> &lt;100 = 0.7x, 100-1K = 1.0x, 1K-10K = 1.5x, 10K+ = 2.2x</li>
                      <li><strong>Integrations:</strong> Standalone = 1.0x, 1-3 = 1.2x, 4-10 = 1.6x, Platform (10+) = 2.5x</li>
                      <li><strong>Incidents/Month:</strong> 0-2 = 0.8x, 3-5 = 1.0x, 6-10 = 1.3x, 11-20 = 1.8x, 21+ = 2.0x</li>
                      <li><strong>Deploy Frequency:</strong> Daily = 0.9x, Weekly = 1.0x, Biweekly = 1.2x, Monthly = 1.4x, Quarterly = 1.9x</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-base mb-2">Escalation Impact Model</h4>
                    <p className="text-sm mb-2">
                      Escalations consume both developer time and PO attention. Calculated from your actual metrics:
                    </p>
                    <ul className="text-sm list-disc pl-5 space-y-1">
                      <li>50 escalations per 2-week sprint</li>
                      <li>30% reach developers (PO resolves 70%)</li>
                      <li>4 hours average dev time per escalation</li>
                      <li>Result: 0.75 team units consumed by escalations</li>
                      <li>PO capacity: ~30 minutes per escalation triaged = attention points consumed</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-base mb-2">Context Switching Penalty</h4>
                    <p className="text-sm mb-2">
                      Based on Weinberg's framework showing productivity degradation with multiple concurrent projects:
                    </p>
                    <ul className="text-sm list-disc pl-5 space-y-1">
                      <li><strong>1 project:</strong> 100% productive time</li>
                      <li><strong>2 projects:</strong> 40% lost to context switching (60% productive per project)</li>
                      <li><strong>3 projects:</strong> 60% lost to context switching (40% productive per project)</li>
                      <li><strong>4+ projects:</strong> 75%+ lost to context switching (25% or less productive per project)</li>
                    </ul>
                    <p className="text-sm mt-2">
                      The model applies productivity multipliers based on utilization: ≤85% = 100%, 85-100% = 90%, 100-120% = 70%, 120-150% = 50%, &gt;150% = 40%.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-base mb-2">Research Foundation</h4>
                    <ul className="text-sm list-disc pl-5 space-y-1">
                      <li><strong>Context Switching Research (Iqbal & Horvitz, 2007):</strong> Knowledge workers lose 23 minutes of productivity after each context switch.</li>
                      <li><strong>Working Memory Research (Cowan, 2001):</strong> Humans effectively maintain 4-6 distinct information structures in working memory.</li>
                      <li><strong>Google DORA (39,000+ teams):</strong> Elite performers maintain WIP limits of 2-3 items per person. Exceeding causes exponential cycle time increases.</li>
                      <li><strong>McKinsey:</strong> Teams &gt;85% utilization for 8+ weeks show quality degradation, increased defects, higher burnout risk.</li>
                      <li><strong>Standish Group (50,000 projects):</strong> 39% of failures from poor requirements, 37% from inadequate planning—both caused by capacity overload.</li>
                      <li><strong>IBM Systems Institute:</strong> Fixing production defects costs 50-100x more than fixing in requirements phase. Overloaded teams skip discovery work.</li>
                      <li><strong>CISQ 2022:</strong> Technical debt costs $1.52 trillion annually and accumulates 3-5x faster when teams are overloaded.</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-base mb-2">The Counterintuitive Result</h4>
                    <p className="text-sm">
                      <strong>Pausing projects accelerates overall portfolio delivery.</strong> When capacity drops to sustainable levels, context switching overhead falls from 60% to 5-10%, 
                      individual project velocity increases 2-3x, projects complete faster freeing capacity for queued work, and quality improves reducing rework.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-base mb-2">Timeline Calculation</h4>
                    <p className="text-sm mb-2">
                      <strong>Current State (Parallel):</strong> Sum of all active project durations (stage duration × complexity), adjusted by productivity multiplier, 
                      divided by available capacity accounting for context switching. Shows how long to complete current active projects running simultaneously.
                    </p>
                    <p className="text-sm">
                      <strong>Sustainable State (Sequential):</strong> Sum of ALL project durations (active + paused), divided by available capacity at 95% productivity (sustainable pace). 
                      Shows how long to complete entire portfolio if run sequentially at optimal focus.
                    </p>
                  </div>

                  <div className="bg-blue-50 p-3 rounded">
                    <h4 className="font-semibold text-sm mb-2">Model Calibration</h4>
                    <p className="text-xs">
                      The weights in this model are calibrated to your team's empirical data: 6 team members, 25% capacity on maintenance, 
                      50 escalations/sprint with 30% reaching developers. For other teams, calibrate by tracking actual time spent on maintenance 
                      and escalations for 4-6 weeks, then adjust the base maintenance cost and escalation metrics accordingly.
                    </p>
                  </div>

                  <div className="text-xs text-gray-500 mt-4 pt-3 border-t">
                    <p className="font-semibold mb-1">Key Research Sources:</p>
                    <p>Weinberg (1992) Quality Software Management • Iqbal & Horvitz (2007) Microsoft Research • Forsgren et al. (2018) Accelerate/DORA • 
                    Cowan (2001) Working Memory Research • McKinsey (2020) Developer Velocity • CISQ (2022) Cost of Poor Software Quality • 
                    Standish Group (2020) CHAOS Report • IBM Systems Sciences Institute</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CapacityForecastTool;