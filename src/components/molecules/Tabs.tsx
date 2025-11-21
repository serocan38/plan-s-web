import { Tab as MuiTab, Tabs as MuiTabs, type TabsProps as MuiTabsProps } from '@mui/material';
import type React from 'react';
import { useState } from 'react';

export interface TabItem {
  label: string;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps extends Omit<MuiTabsProps, 'value' | 'onChange'> {
  tabs: TabItem[];
  defaultTab?: number;
  onTabChange?: (index: number) => void;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, defaultTab = 0, onTabChange, ...rest }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);

  const handleChange = (_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
    onTabChange?.(newValue);
  };

  return (
    <div>
      <MuiTabs value={activeTab} onChange={handleChange} className="mb-4" {...rest}>
        {tabs.map((tab) => (
          <MuiTab key={tab.label} label={tab.label} disabled={tab.disabled} />
        ))}
      </MuiTabs>
      {tabs[activeTab]?.content}
    </div>
  );
};
