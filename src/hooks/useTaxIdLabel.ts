import { useFactorySettings } from './api/useDashboard';

export const DEFAULT_TAX_ID_LABEL = 'Tax ID';

/** What this business calls its tax number (GST, VAT, EIN...). Editable in the business profile. */
export const useTaxIdLabel = (): string => {
  const { data } = useFactorySettings();
  return data?.taxIdLabel?.trim() || DEFAULT_TAX_ID_LABEL;
};
