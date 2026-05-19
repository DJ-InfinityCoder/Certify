export interface BadgePlacement {
  id: string;
  label: string;
  xPercent: number;
  yPercent: number;
  fontFamily?: string;
  fontSize?: number;
  fontColor?: string;
  fontWeight?: string;
  visible: boolean;
  testValue?: string;
  // Signature Image attributes
  isImage?: boolean;
  imageSrc?: string | null;
  widthPercent?: number;
}

export interface CertificateData {
  name: string;
  role: string;
  certificateId: string;
  [key: string]: string; // Support dynamic custom text columns!
}

export interface WizardState {
  currentStep: number;
  templateImage: string | null;
  templateFileName: string;
  templateWidth: number;
  templateHeight: number;
  placements: BadgePlacement[];
  isDesignLocked: boolean;
  excelData: Record<string, string>[];
  mappedData: CertificateData[];
  nameColumn: string;
  roleColumn: string;
  customMappings?: Record<string, string>; // Maps custom placement.id -> excel column name
  idFormat: string;
  startSerial: number;
  exportFormat: 'png' | 'jpeg' | 'pdf';
  excludeTemplateBackground?: boolean;
}

export const DEFAULT_PLACEMENTS: BadgePlacement[] = [
  {
    id: 'name',
    label: 'Candidate Name',
    xPercent: 50,
    yPercent: 45,
    fontFamily: 'Inter',
    fontSize: 48,
    fontColor: '#1A1A2E',
    fontWeight: '700',
    visible: true,
    testValue: 'Johnathan Doe',
  },
  {
    id: 'certificateId',
    label: 'Certificate ID',
    xPercent: 50,
    yPercent: 78,
    fontFamily: 'Inter',
    fontSize: 20,
    fontColor: '#4A4A68',
    fontWeight: '400',
    visible: true,
    testValue: 'CFRT-2026-0001',
  },
  {
    id: 'role',
    label: 'Role / Position',
    xPercent: 50,
    yPercent: 55,
    fontFamily: 'Inter',
    fontSize: 28,
    fontColor: '#E63977',
    fontWeight: '400',
    visible: true,
    testValue: 'Lead Software Engineer',
  },
];
