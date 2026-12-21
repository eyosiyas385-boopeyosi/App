export type SimSlot = 1 | 2;

export type DialerTab = 'keypad' | 'recents' | 'contacts';

export type RecentsFilter = 'all' | 'missed';

export type StudioTab = 'menus' | 'sims' | 'android';

export type CallDirection = 'outgoing' | 'incoming' | 'missed';

export interface SimProfile {
  slot: SimSlot;
  label: string;
  shortName: string;
  carrier: string;
  phoneNumber: string;
  currency: string;
  balance: number;
  dataMb: number;
  smsCount: number;
  imei: string;
  signalBars: number;
}

export interface BankProfile {
  bankName: string;
  accountNumber: string;
  savingsAccount: string;
  balance: number;
  savingsBalance: number;
  currency: string;
  receiverName?: string;
}

export type UssdActionType =
  | 'buy_bundle'
  | 'top_up'
  | 'transfer_amount'
  | 'bank_transfer'
  | 'bank_own_transfer'
  | 'bank_airtime';

export interface UssdAction {
  type: UssdActionType;
  cost?: number;
  dataMb?: number;
  sms?: number;
  airtime?: number;
}

export interface UssdOption {
  key: string;
  label: string;
  nextNodeId?: string;
  response?: string;
  action?: UssdAction;
}

export interface UssdNode {
  id: string;
  message: string;
  inputMode: 'none' | 'menu' | 'text';
  options?: UssdOption[];
  nextNodeId?: string;
  inputPlaceholder?: string;
  action?: UssdAction;
}

export interface UssdMenu {
  id: string;
  code: string;
  title: string;
  category: 'Banking' | 'Balance' | 'Data' | 'Transfer' | 'Device' | 'Custom';
  simScope: 'both' | SimSlot;
  rootNodeId: string;
  nodes: Record<string, UssdNode>;
}

export interface RecentRecord {
  id: string;
  target: string;
  label?: string;
  location?: string;
  direction: CallDirection;
  hd?: boolean;
  hideSimBadge?: boolean;
  missedCount?: number;
  sim: SimSlot;
  timestamp: number;
  responsePreview: string;
  durationSec?: number;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  note?: string;
  favorite: boolean;
  preferredSim?: SimSlot;
}

export interface DialerPreferences {
  dtmfSound: boolean;
  vibrate: boolean;
  showQuickCodes: boolean;
  flashForCalls: boolean;
  autoRecordCalls: boolean;
  whatsappEnhancement: boolean;
  identifyUnknownNumbers: boolean;
  callerIdDisplay: 'fullscreen' | 'banner';
  blockedNumbers: string[];
}

export interface AppState {
  simProfiles: Record<SimSlot, SimProfile>;
  bankProfile: BankProfile;
  ussdMenus: UssdMenu[];
  recents: RecentRecord[];
  contacts: Contact[];
  preferences: DialerPreferences;
}
