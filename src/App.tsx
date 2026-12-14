import React, { useState, useEffect, useCallback } from 'react';
import { BrokerConfig, Property, Development, LandingPage, Lead } from './types';
import {
  getInitialConfig,
  getInitialProperties,
  fetchConfig,
  saveConfig,
  fetchProperties,
  saveProperty,
  deleteProperty,
  fetchDevelopments,
  saveDevelopment,
  deleteDevelopment,
  fetchLandingPages,
  saveLandingPage,
  deleteLandingPage,
  fetchLeads,
  saveLead,
  updateLeadStatus,
} from './services/firebaseService';

import { CinematicIntro } from './components/CinematicIntro';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Manifesto } from './components/Manifesto';
import { SignatureSpotlight } from './components/SignatureSpotlight';
import { PropertyList, PropertySearchFilters } from './components/PropertyList';
import { DevelopmentsSection } from './components/DevelopmentsSection';
import { RegionsSection } from './components/RegionsSection';
import { AboutSection } from './components/AboutSection';
import { AssessoriaSection } from './components/AssessoriaSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { FloatingSocialButtons } from './components/FloatingSocialButtons';
import { VirtualAssistant } from './components/VirtualAssistant';
import { AdminPanel } from './components/AdminPanel';
import { PropertyDetailModal } from './components/PropertyDetailModal';

function isDirectAdminUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/admin' || window.location.hash === '#admin';
}

export default function App() {
  const [showIntro, setShowIntro] = useState(() => !isDirectAdminUrl());
  const [config, setConfig] = useState<BrokerConfig>(() => getInitialConfig());
  const [properties, setProperties] = useState<Property[]>(() =>
    getInitialProperties()
  );
  const [developments, setDevelopments] = useState<Development[]>([]);
  const [landingPages, setLandingPages] = useState<LandingPage[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);

  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [adminOpen, setAdminOpen] = useState(() => isDirectAdminUrl());
  const [activeSection, setActiveSection] = useState('hero');
  const [heroSearchFilters, setHeroSearchFilters] = useState<
    PropertySearchFilters | undefined
  >(undefined);

  useEffect(() => {
    let active = true;
    async function syncRemote() {
      try {
        const [cfg, props, devs, lps, lds] = await Promise.all([
          fetchConfig(),
          fetchProperties(),
          fetchDevelopments(),
          fetchLandingPages(),
          fetchLeads(),
        ]);
        if (!active) return;
        setConfig(cfg);
        setProperties(props);
        setDevelopments(devs);
        setLandingPages(lps);
        setLeads(lds);
      } catch (err) {
        console.warn('Background sync skipped:', err);
      }
    }
    syncRemote();
    return () => {
      active = false;
    };
  }, []);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  const handleSaveConfig = async (newConfig: BrokerConfig) => {
    setConfig(newConfig);
    await saveConfig(newConfig);
  };

  const handleSaveProperty = async (propertyData: any) => {
    await saveProperty(propertyData);
    const updated = await fetchProperties();
    setProperties(updated);
  };

  const handleDeletePropertyId = async (id: string) => {
    await deleteProperty(id);
    const updated = await fetchProperties();
    setProperties(updated);
  };

  const handleSaveDev = async (devData: any) => {
    await saveDevelopment(devData);
    const updated = await fetchDevelopments();
    setDevelopments(updated);
  };

  const handleDeleteDevId = async (id: string) => {
    await deleteDevelopment(id);
    const updated = await fetchDevelopments();
    setDevelopments(updated);
  };

  const handleSaveLp = async (lpData: any) => {
    await saveLandingPage(lpData);
    const updated = await fetchLandingPages();
    setLandingPages(updated);
  };

  const handleDeleteLpId = async (id: string) => {
    await deleteLandingPage(id);
    const updated = await fetchLandingPages();
    setLandingPages(updated);
  };

  const handleLeadSubmit = async (leadData: any) => {
    await saveLead(leadData);
    const updated = await fetchLeads();
    setLeads(updated);
  };

  const handleUpdateLeadStatusId = async (
    id: string,
    status: Lead['status'],
    notes?: string
  ) => {
    await updateLeadStatus(id, status, notes);
    const updated = await fetchLeads();
    setLeads(updated);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F1] text-[#14161A] font-sans selection:bg-[#A9743F] selection:text-white">
      {showIntro && (
        <CinematicIntro
          brokerName={config.name}
          creci={config.creci}
          onComplete={handleIntroComplete}
        />
      )}

      <Navbar
        config={config}
        onOpenAdmin={() => setAdminOpen(true)}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
      />

      <Hero
        config={config}
        properties={properties}
        onSearchSubmit={(filters) => {
          setHeroSearchFilters({ ...filters });
        }}
        onSelectProperty={(prop) => setSelectedProperty(prop)}
      />

      <Manifesto config={config} />

      <SignatureSpotlight
        properties={properties}
        config={config}
        onSelectProperty={(prop) => setSelectedProperty(prop)}
      />

      <PropertyList
        properties={properties}
        config={config}
        onSelectProperty={(prop) => setSelectedProperty(prop)}
        initialFilters={heroSearchFilters}
      />

      <DevelopmentsSection developments={developments} config={config} />

      <RegionsSection
        properties={properties}
        onSelectRegion={(city, query) => {
          setHeroSearchFilters({
            purpose: 'todos',
            type: 'todos',
            city,
            query: query || '',
          });
        }}
      />

      <AboutSection config={config} />

      <AssessoriaSection config={config} />

      <ContactSection config={config} onLeadSubmit={handleLeadSubmit} />

      <Footer config={config} onOpenAdmin={() => setAdminOpen(true)} />

      {!showIntro && !selectedProperty && !adminOpen && (
        <>
          <VirtualAssistant config={config} properties={properties} />
          <FloatingSocialButtons config={config} />
        </>
      )}

      {selectedProperty && (
        <PropertyDetailModal
          property={selectedProperty}
          allProperties={properties}
          config={config}
          onClose={() => setSelectedProperty(null)}
          onSelectProperty={(prop) => setSelectedProperty(prop)}
          onLeadSubmit={handleLeadSubmit}
        />
      )}

      {adminOpen && (
        <AdminPanel
          config={config}
          properties={properties}
          developments={developments}
          landingPages={landingPages}
          leads={leads}
          onClose={() => {
            setAdminOpen(false);
            if (typeof window !== 'undefined' && window.location.pathname === '/admin') {
              window.history.replaceState(null, '', '/');
            }
          }}
          onSaveConfig={handleSaveConfig}
          onSaveProperty={handleSaveProperty}
          onDeleteProperty={handleDeletePropertyId}
          onSaveDevelopment={handleSaveDev}
          onDeleteDevelopment={handleDeleteDevId}
          onSaveLandingPage={handleSaveLp}
          onDeleteLandingPage={handleDeleteLpId}
          onUpdateLeadStatus={handleUpdateLeadStatusId}
        />
      )}
    </div>
  );
}
