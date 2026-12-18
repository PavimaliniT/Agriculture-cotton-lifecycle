import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CommandLayout } from './components/layout/CommandLayout';
import { AnalyticsSimulation } from './modules/AnalyticsSimulation';
import { AutonomousRobotsView } from './modules/AutonomousRobotsView';
import { CottonTraceability } from './modules/CottonTraceability';
import { CropIntelligence } from './modules/CropIntelligence';
import { DigitalTwinExplorer } from './modules/DigitalTwinExplorer';
import { DroneMonitoring } from './modules/DroneMonitoring';
import { ExpoPresentationMode } from './modules/ExpoPresentationMode';
import { HarvestManagement } from './modules/HarvestManagement';
import { IoTMonitoring } from './modules/IoTMonitoring';
import { OverviewDashboard } from './modules/OverviewDashboard';
import { ProcessingFacilityView } from './modules/ProcessingFacilityView';
import { useEnvirobotStore } from './store/useEnvirobotStore';

export const App: React.FC = () => {
  const initializeFromService = useEnvirobotStore((s) => s.initializeFromService);

  useEffect(() => {
    void initializeFromService();
  }, [initializeFromService]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<CommandLayout />}>
          <Route path="/" element={<OverviewDashboard />} />
          <Route path="/digital-twin" element={<DigitalTwinExplorer />} />
          <Route path="/crops" element={<CropIntelligence />} />
          <Route path="/robots" element={<AutonomousRobotsView />} />
          <Route path="/drones" element={<DroneMonitoring />} />
          <Route path="/iot" element={<IoTMonitoring />} />
          <Route path="/harvest" element={<HarvestManagement />} />
          <Route path="/processing" element={<ProcessingFacilityView />} />
          <Route path="/traceability" element={<CottonTraceability />} />
          <Route path="/analytics" element={<AnalyticsSimulation />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
        <Route path="/expo" element={<ExpoPresentationMode />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
