import { AppState, BankProfile, Contact, RecentRecord, SimProfile, UssdMenu } from '../types/dialer';

export const DEFAULT_SIM_PROFILES: Record<1 | 2, SimProfile> = {
  1: {
    slot: 1,
    label: 'SIM 1',
    shortName: 'Ethio',
    carrier: 'Ethio Telecom (Sim)',
    phoneNumber: '+251 911 204 890',
    currency: 'ETB',
    balance: 245.5,
    dataMb: 3480,
    smsCount: 142,
    imei: '358924109482716',
    signalBars: 4,
  },
  2: {
    slot: 2,
    label: 'SIM 2',
    shortName: 'Safari',
    carrier: 'Safaricom (Sim)',
    phoneNumber: '+251 701 883 120',
    currency: 'ETB',
    balance: 180.0,
    dataMb: 6120,
    smsCount: 85,
    imei: '358924109482724',
    signalBars: 4,
  },
};

export const DEFAULT_BANK_PROFILE: BankProfile = {
  bankName: 'Commercial Bank of Ethiopia',
  accountNumber: '1000482910421',
  savingsAccount: '1000837261905',
  balance: 20000000,
  savingsBalance: 28900.0,
  currency: 'ETB',
  receiverName: 'Abebe Kebede Tola',
};

export const DEFAULT_USSD_MENUS: UssdMenu[] = [
  {
    id: 'menu-cbe',
    code: '*889#',
    title: 'CBE Mobile Banking',
    category: 'Banking',
    simScope: 'both',
    rootNodeId: 'pin-login',
    nodes: {
      'pin-login': {
        id: 'pin-login',
        message: 'Welcome to CBE Mobile Banking.\nPlease enter your PIN to login:',
        inputMode: 'text',
        inputPlaceholder: '',
        nextNodeId: 'root',
      },
      root: {
        id: 'root',
        message: '',
        inputMode: 'menu',
        options: [
          { key: '1', label: 'My Account', nextNodeId: 'my-account' },
          { key: '2', label: 'Transfer to CBE Account', nextNodeId: 'cbe-transfer-source' },
          { key: '3', label: 'Beneficiary', nextNodeId: 'beneficiary' },
          { key: '4', label: 'Own Account Transfer', nextNodeId: 'own-transfer' },
          { key: '5', label: 'CBE Fast Loan', nextNodeId: 'fast-loan' },
          { key: '6', label: 'ATM Cash Out', nextNodeId: 'atm-cashout' },
          { key: '7', label: 'Airtime', nextNodeId: 'cbe-airtime' },
          { key: '8', label: 'Other Transfers', nextNodeId: 'other-transfers' },
          { key: '9', label: 'CBEBirr', nextNodeId: 'cbebirr' },
          { key: '10', label: 'Next', nextNodeId: 'page-2' },
        ],
      },
      'page-2': {
        id: 'page-2',
        message: '',
        inputMode: 'menu',
        options: [
          { key: '11', label: 'Utility Payment', nextNodeId: 'utility' },
          { key: '12', label: 'PIN Change', nextNodeId: 'pin-change' },
          { key: '13', label: 'Mini Statement', nextNodeId: 'mini-stmt' },
          { key: '0', label: 'Back', nextNodeId: 'root' },
        ],
      },
      'my-account': {
        id: 'my-account',
        message: 'My Account',
        inputMode: 'menu',
        options: [
          { key: '1', label: 'Account Balance', nextNodeId: 'acct-balance' },
          { key: '2', label: 'Mini Statement', nextNodeId: 'mini-stmt' },
          { key: '0', label: 'Back', nextNodeId: 'root' },
        ],
      },
      'acct-balance': {
        id: 'acct-balance',
        message:
          'Account: {{bankAccount}}\nAvailable Balance: {{bankBalance}} {{bankCurrency}}\nSavings: {{bankSavings}} {{bankCurrency}}\nUpdated: {{date}} {{time}}',
        inputMode: 'none',
      },
      'mini-stmt': {
        id: 'mini-stmt',
        message:
          'Last Transactions ({{bankAccount}}):\n1. {{date}} -100.00 ETB Airtime\n2. {{date}} +2500.00 ETB Deposit\n3. {{date}} -450.00 ETB Transfer\nBal: {{bankBalance}} {{bankCurrency}}',
        inputMode: 'none',
      },
      'cbe-transfer-source': {
        id: 'cbe-transfer-source',
        message: 'Transfer from CBE Account',
        inputMode: 'menu',
        options: [
          { key: '1', label: 'Youth Saving Ac-0421', nextNodeId: 'cbe-transfer-acct' },
          { key: '2', label: 'Back', nextNodeId: 'root' },
        ],
      },
      'cbe-transfer-acct': {
        id: 'cbe-transfer-acct',
        message: 'Please enter Phone OR account you want to transfer',
        inputMode: 'text',
        inputPlaceholder: '',
        nextNodeId: 'cbe-transfer-amt',
      },
      'cbe-transfer-amt': {
        id: 'cbe-transfer-amt',
        message:
          'Yared Alemu Tadesse ETB Youth Saving Ac-0421 to {{recipientName}} ETB Saving Ac-{{recipientLast4}}\nEnter Amount',
        inputMode: 'text',
        inputPlaceholder: '',
        nextNodeId: 'cbe-transfer-reason',
      },
      'cbe-transfer-reason': {
        id: 'cbe-transfer-reason',
        message:
          'Yared Alemu Tadesse ETB Youth Saving Ac-0421 to {{recipientName}} ETB Saving Ac-{{recipientLast4}}\nAmount:{{amountRaw}}\nEnter Reason',
        inputMode: 'text',
        inputPlaceholder: '',
        nextNodeId: 'cbe-transfer-pin',
      },
      'cbe-transfer-pin': {
        id: 'cbe-transfer-pin',
        message:
          'Yared Alemu Tadesse ETB Youth Saving Ac-0421 to {{recipientName}} ETB Saving Ac-{{recipientLast4}}\nAmount:{{amountRaw}}\nRemark:{{remark}}\nEnter PIN to pay',
        inputMode: 'text',
        inputPlaceholder: '',
        nextNodeId: 'cbe-transfer-done',
        action: { type: 'bank_transfer' },
      },
      'cbe-transfer-done': {
        id: 'cbe-transfer-done',
        message:
          'Completed ETB{{total}} transfer From Yared Alemu Tadesse to {{recipientName}}-{{recipientLast4}}. To {{remark}} on {{ddmmyyyy}} {{refCode}} Service Charge',
        inputMode: 'menu',
        options: [
          { key: '#', label: 'Next', nextNodeId: 'cbe-transfer-charge' },
        ],
      },
      'cbe-transfer-charge': {
        id: 'cbe-transfer-charge',
        message:
          'Service Charge: ETB 0.50\nVAT (15%): ETB 0.08\nDisaster Recovery (5%): ETB 0.03\nTotal Debited: ETB {{total}}\nRemaining Bal: {{bankBalance}} {{bankCurrency}}\nRef: {{refCode}}',
        inputMode: 'none',
      },
      beneficiary: {
        id: 'beneficiary',
        message: 'Saved Beneficiaries (Offline)',
        inputMode: 'menu',
        options: [
          { key: '1', label: 'Hanna Girma (1000223344551)', nextNodeId: 'cbe-transfer-amt' },
          { key: '2', label: 'Biruk Solomon (1000667788992)', nextNodeId: 'cbe-transfer-amt' },
          { key: '0', label: 'Back', nextNodeId: 'root' },
        ],
      },
      'own-transfer': {
        id: 'own-transfer',
        message:
          'Transfer from {{bankAccount}} ({{bankBalance}} {{bankCurrency}}) to Savings {{bankSavingsAccount}}.\nEnter amount:',
        inputMode: 'text',
        inputPlaceholder: 'e.g. 500',
        nextNodeId: 'own-transfer-done',
        action: { type: 'bank_own_transfer' },
      },
      'own-transfer-done': {
        id: 'own-transfer-done',
        message:
          'Own Account Transfer Complete\nMoved: {{amount}} {{bankCurrency}}\nMain: {{bankBalance}} {{bankCurrency}}\nSavings: {{bankSavings}} {{bankCurrency}}',
        inputMode: 'none',
      },
      'fast-loan': {
        id: 'fast-loan',
        message:
          'CBE Fast Loan (Simulated)\nEligible Limit: 5,000.00 ETB\nActive Loan: 0.00 ETB\nThis is an offline simulation.',
        inputMode: 'none',
      },
      'atm-cashout': {
        id: 'atm-cashout',
        message:
          'Cardless ATM Cash Out (Simulated)\nOne-time code generated:\n482910\nValid offline demo only.',
        inputMode: 'none',
      },
      'cbe-airtime': {
        id: 'cbe-airtime',
        message: 'Buy Airtime for {{number}}\nEnter amount ({{bankCurrency}}):',
        inputMode: 'text',
        inputPlaceholder: 'e.g. 50',
        nextNodeId: 'cbe-airtime-done',
        action: { type: 'bank_airtime' },
      },
      'cbe-airtime-done': {
        id: 'cbe-airtime-done',
        message:
          'Airtime Purchased (Simulated)\nAdded: {{amount}} {{bankCurrency}} to {{sim}}\nSIM Balance: {{balance}} {{currency}}\nBank Balance: {{bankBalance}} {{bankCurrency}}',
        inputMode: 'none',
      },
      'other-transfers': {
        id: 'other-transfers',
        message: 'Other Transfers',
        inputMode: 'menu',
        options: [
          { key: '1', label: 'Other Bank (RTGS/Instant)', nextNodeId: 'cbe-transfer-acct' },
          { key: '2', label: 'Wallet Transfer', nextNodeId: 'cbebirr' },
          { key: '0', label: 'Back', nextNodeId: 'root' },
        ],
      },
      cbebirr: {
        id: 'cbebirr',
        message:
          'CBEBirr Wallet (Simulated)\nPhone: {{number}}\nLinked Bank Balance: {{bankBalance}} {{bankCurrency}}',
        inputMode: 'none',
      },
      utility: {
        id: 'utility',
        message: 'Utility Payment',
        inputMode: 'menu',
        options: [
          { key: '1', label: 'Electric Utility (EEU)', response: 'EEU bill lookup simulated.\nNo pending balance due.' },
          { key: '2', label: 'Water & Sewerage', response: 'Water bill lookup simulated.\nCurrent bill: 0.00 ETB.' },
          { key: '0', label: 'Back', nextNodeId: 'page-2' },
        ],
      },
      'pin-change': {
        id: 'pin-change',
        message: 'PIN Change is simulated locally.\nEnter a demo 4-digit PIN:',
        inputMode: 'text',
        inputPlaceholder: '****',
        nextNodeId: 'pin-done',
      },
      'pin-done': {
        id: 'pin-done',
        message: 'Demo PIN update acknowledged offline. No real banking account was modified.',
        inputMode: 'none',
      },
    },
  },
  {
    id: 'menu-balance',
    code: '*804#',
    title: 'Balance & Usage',
    category: 'Balance',
    simScope: 'both',
    rootNodeId: 'root',
    nodes: {
      root: {
        id: 'root',
        message:
          '{{carrier}}\nAccount: {{number}}\nAirtime: {{balance}} {{currency}}\nData: {{data}}\nSMS: {{sms}} remaining',
        inputMode: 'menu',
        options: [
          { key: '1', label: 'Detailed usage summary', nextNodeId: 'details' },
          {
            key: '2',
            label: 'Buy quick 500 MB (25 ETB)',
            nextNodeId: 'bought-500',
            action: { type: 'buy_bundle', cost: 25, dataMb: 500 },
          },
          {
            key: '3',
            label: 'Add simulated top-up (+100 ETB)',
            nextNodeId: 'topped-up',
            action: { type: 'top_up', airtime: 100 },
          },
        ],
      },
      details: {
        id: 'details',
        message:
          'Usage Summary ({{sim}})\nMain wallet: {{balance}} {{currency}}\nActive data: {{data}}\nSMS bundle: {{sms}}\nUpdated: {{date}} {{time}}',
        inputMode: 'none',
      },
      'bought-500': {
        id: 'bought-500',
        message:
          'Package activated (offline).\nAdded: 500 MB data\nNew balance: {{balance}} {{currency}}\nTotal data: {{data}}',
        inputMode: 'none',
      },
      'topped-up': {
        id: 'topped-up',
        message:
          'Recharge successful (offline).\nAdded: 100.00 {{currency}}\nNew balance: {{balance}} {{currency}}',
        inputMode: 'none',
      },
    },
  },
  {
    id: 'menu-packages',
    code: '*999#',
    title: 'Data & Voice Bundles',
    category: 'Data',
    simScope: 'both',
    rootNodeId: 'root',
    nodes: {
      root: {
        id: 'root',
        message: 'Welcome to {{carrier}} Packages.\nBalance: {{balance}} {{currency}}',
        inputMode: 'menu',
        options: [
          { key: '1', label: 'Internet Data Bundles', nextNodeId: 'data' },
          { key: '2', label: 'SMS Packs', nextNodeId: 'sms' },
          { key: '3', label: 'Check Active Packages', nextNodeId: 'active' },
          { key: '4', label: 'Quick Top-Up Voucher', nextNodeId: 'voucher' },
        ],
      },
      data: {
        id: 'data',
        message: 'Select a simulated data bundle:',
        inputMode: 'menu',
        options: [
          {
            key: '1',
            label: 'Daily 300 MB - 15 {{currency}}',
            nextNodeId: 'confirm-daily',
            action: { type: 'buy_bundle', cost: 15, dataMb: 300 },
          },
          {
            key: '2',
            label: 'Weekly 1.5 GB - 45 {{currency}}',
            nextNodeId: 'confirm-weekly',
            action: { type: 'buy_bundle', cost: 45, dataMb: 1536 },
          },
          {
            key: '3',
            label: 'Monthly 5 GB - 120 {{currency}}',
            nextNodeId: 'confirm-monthly',
            action: { type: 'buy_bundle', cost: 120, dataMb: 5120 },
          },
        ],
      },
      'confirm-daily': {
        id: 'confirm-daily',
        message: 'Daily 300 MB activated.\nWallet: {{balance}} {{currency}}\nTotal data: {{data}}',
        inputMode: 'none',
      },
      'confirm-weekly': {
        id: 'confirm-weekly',
        message: 'Weekly 1.5 GB activated.\nWallet: {{balance}} {{currency}}\nTotal data: {{data}}',
        inputMode: 'none',
      },
      'confirm-monthly': {
        id: 'confirm-monthly',
        message: 'Monthly 5 GB activated.\nWallet: {{balance}} {{currency}}\nTotal data: {{data}}',
        inputMode: 'none',
      },
      sms: {
        id: 'sms',
        message: 'Select an offline SMS pack:',
        inputMode: 'menu',
        options: [
          {
            key: '1',
            label: '50 SMS - 5 {{currency}}',
            nextNodeId: 'sms-done',
            action: { type: 'buy_bundle', cost: 5, sms: 50 },
          },
          {
            key: '2',
            label: '200 SMS - 15 {{currency}}',
            nextNodeId: 'sms-done',
            action: { type: 'buy_bundle', cost: 15, sms: 200 },
          },
        ],
      },
      'sms-done': {
        id: 'sms-done',
        message: 'SMS pack activated.\nSMS remaining: {{sms}}\nWallet: {{balance}} {{currency}}',
        inputMode: 'none',
      },
      active: {
        id: 'active',
        message:
          'Active Bundles on {{sim}}:\n- Data remaining: {{data}}\n- SMS remaining: {{sms}}\n- Main airtime: {{balance}} {{currency}}',
        inputMode: 'none',
      },
      voucher: {
        id: 'voucher',
        message: 'Enter any test voucher code to simulate +50 {{currency}} top-up:',
        inputMode: 'text',
        inputPlaceholder: '123456789012',
        nextNodeId: 'voucher-ok',
        action: { type: 'top_up', airtime: 50 },
      },
      'voucher-ok': {
        id: 'voucher-ok',
        message:
          'Voucher {{input}} accepted.\nAdded: 50.00 {{currency}}\nNew balance: {{balance}} {{currency}}',
        inputMode: 'none',
      },
    },
  },
  {
    id: 'menu-transfer',
    code: '*806#',
    title: 'Airtime Transfer',
    category: 'Transfer',
    simScope: 'both',
    rootNodeId: 'root',
    nodes: {
      root: {
        id: 'root',
        message: '{{carrier}} Transfer\nAvailable: {{balance}} {{currency}}\nEnter recipient number:',
        inputMode: 'text',
        inputPlaceholder: '0911xxxxxx',
        nextNodeId: 'amount',
      },
      amount: {
        id: 'amount',
        message: 'Recipient: {{input}}\nEnter amount to send:',
        inputMode: 'text',
        inputPlaceholder: '20',
        nextNodeId: 'done',
        action: { type: 'transfer_amount' },
      },
      done: {
        id: 'done',
        message:
          'Transfer complete (simulated).\nSent: {{amount}} {{currency}}\nRemaining: {{balance}} {{currency}}',
        inputMode: 'none',
      },
    },
  },
  {
    id: 'menu-mobile-money',
    code: '*127#',
    title: 'Mobile Wallet',
    category: 'Transfer',
    simScope: 'both',
    rootNodeId: 'root',
    nodes: {
      root: {
        id: 'root',
        message: 'Offline Wallet Menu',
        inputMode: 'menu',
        options: [
          { key: '1', label: 'Check Wallet Balance', nextNodeId: 'bal' },
          {
            key: '2',
            label: 'Top up 30 {{currency}} airtime',
            nextNodeId: 'airtime',
            action: { type: 'top_up', airtime: 30 },
          },
          { key: '3', label: 'Mini Statement', nextNodeId: 'stmt' },
        ],
      },
      bal: {
        id: 'bal',
        message: 'Wallet Balance ({{sim}})\nAvailable: {{balance}} {{currency}}\nAs of {{date}} {{time}}',
        inputMode: 'none',
      },
      airtime: {
        id: 'airtime',
        message: 'Self airtime top-up complete.\nWallet: {{balance}} {{currency}}',
        inputMode: 'none',
      },
      stmt: {
        id: 'stmt',
        message:
          'Last 3 Simulated Entries:\n- {{date}} Balance check (0.00)\n- {{date}} Data bundle (-15.00)\n- {{date}} Test top-up (+100.00)',
        inputMode: 'none',
      },
    },
  },
  {
    id: 'menu-info',
    code: '*#06#',
    title: 'Device IMEI Info',
    category: 'Device',
    simScope: 'both',
    rootNodeId: 'root',
    nodes: {
      root: {
        id: 'root',
        message: 'IMEI 1\n{{imei1}}\n\nIMEI 2\n{{imei2}}',
        inputMode: 'none',
      },
    },
  },
  {
    id: 'menu-my-number',
    code: '*111#',
    title: 'Show My Number',
    category: 'Balance',
    simScope: 'both',
    rootNodeId: 'root',
    nodes: {
      root: {
        id: 'root',
        message: '{{sim}} · {{carrier}}\nYour simulated number is:\n{{number}}',
        inputMode: 'none',
      },
    },
  },
];

export const DEFAULT_CONTACTS: Contact[] = [
  {
    id: 'c-1',
    name: 'Check phone balance',
    phone: '*704#',
    note: 'SIM Balance Shortcut',
    favorite: true,
    preferredSim: 1,
  },
  {
    id: 'c-2',
    name: 'Check phone balance',
    phone: '*804#',
    note: 'Ethio Telecom Balance',
    favorite: true,
    preferredSim: 1,
  },
  {
    id: 'c-3',
    name: '*889',
    phone: '*889#',
    note: 'Ethio telecom',
    favorite: true,
    preferredSim: 1,
  },
  {
    id: 'c-4',
    name: '*810*10',
    phone: '*810*10#',
    note: 'Quick Service Code',
    favorite: false,
    preferredSim: 1,
  },
  {
    id: 'c-5',
    name: 'Hanna Girma',
    phone: '+251 91 402 8819',
    note: 'Mobile',
    favorite: true,
    preferredSim: 1,
  },
  {
    id: 'c-6',
    name: 'Mekdes Hailu',
    phone: '+251 92 731 5504',
    note: 'Mobile',
    favorite: false,
    preferredSim: 1,
  },
  {
    id: 'c-7',
    name: 'Biruk Solomon',
    phone: '+251 93 618 2290',
    note: 'Ethiopia',
    favorite: false,
    preferredSim: 1,
  },
  {
    id: 'c-8',
    name: 'Nahom Tesfaye',
    phone: '+251 94 259 1743',
    note: 'Ethiopia',
    favorite: false,
    preferredSim: 2,
  },
  {
    id: 'c-9',
    name: 'Liya Worku',
    phone: '096 814 3327',
    note: 'Ethiopia',
    favorite: false,
    preferredSim: 1,
  },
  {
    id: 'c-10',
    name: 'Robel Desta',
    phone: '+251 71 384 6092',
    note: 'Mobile',
    favorite: false,
    preferredSim: 2,
  },
  {
    id: 'c-11',
    name: 'Abel Tadesse',
    phone: '+251 91 512 4401',
    note: 'Mobile',
    favorite: false,
    preferredSim: 1,
  },
  {
    id: 'c-12',
    name: 'Dawit Kebede',
    phone: '+251 92 608 1193',
    note: 'Mobile',
    favorite: false,
    preferredSim: 1,
  },
  {
    id: 'c-13',
    name: 'Eden Alemu',
    phone: '+251 93 442 7785',
    note: 'Mobile',
    favorite: false,
    preferredSim: 2,
  },
  {
    id: 'c-14',
    name: 'Kaleb Mekonnen',
    phone: '+251 94 715 3902',
    note: 'Mobile',
    favorite: false,
    preferredSim: 1,
  },
  {
    id: 'c-15',
    name: 'Selamawit Tesfaye',
    phone: '+251 95 289 6610',
    note: 'Mobile',
    favorite: false,
    preferredSim: 1,
  },
  {
    id: 'c-16',
    name: 'Yohannes Girma',
    phone: '+251 96 304 5128',
    note: 'Mobile',
    favorite: false,
    preferredSim: 2,
  },
];

const buildTodayTime = (hour: number, minute: number) => {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.getTime();
};

const buildDaysAgo = (daysAgo: number, hour: number, minute: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.getTime();
};

// Strictly calls only — 100% fictional placeholder numbers and saved contacts
export const DEFAULT_RECENTS: RecentRecord[] = [
  {
    id: 'r-1',
    target: '+251711048293',
    location: 'Unknown',
    direction: 'outgoing',
    hd: false,
    sim: 1,
    timestamp: buildTodayTime(8, 14),
    responsePreview: 'Outgoing call · 00:46',
    durationSec: 46,
  },
  {
    id: 'r-2',
    target: '+251 91 402 8819',
    label: 'Hanna Girma',
    location: 'Mobile',
    direction: 'outgoing',
    hd: false,
    sim: 1,
    timestamp: buildTodayTime(7, 52),
    responsePreview: 'Outgoing call · 01:18',
    durationSec: 78,
  },
  {
    id: 'r-3',
    target: '+251748291056',
    location: 'Unknown',
    direction: 'outgoing',
    hd: true,
    sim: 1,
    timestamp: buildDaysAgo(1, 20, 14),
    responsePreview: 'Outgoing call · 01:05',
    durationSec: 65,
  },
  {
    id: 'r-4',
    target: '+251735109482',
    location: 'Unknown',
    direction: 'outgoing',
    hd: true,
    sim: 1,
    timestamp: buildDaysAgo(1, 19, 38),
    responsePreview: 'Outgoing call · 00:38',
    durationSec: 38,
  },
  {
    id: 'r-5',
    target: '+251 93 618 2290',
    label: 'Biruk Solomon',
    location: 'Ethiopia',
    direction: 'outgoing',
    hd: false,
    sim: 1,
    timestamp: buildDaysAgo(1, 18, 22),
    responsePreview: 'Outgoing call · 02:05',
    durationSec: 125,
  },
  {
    id: 'r-6',
    target: '+251748291056',
    location: 'Unknown',
    direction: 'incoming',
    hd: true,
    sim: 1,
    timestamp: buildDaysAgo(1, 17, 15),
    responsePreview: 'Incoming call · 00:52',
    durationSec: 52,
  },
  {
    id: 'r-7',
    target: '096 814 3327',
    label: 'Liya Worku',
    location: 'Ethiopia',
    direction: 'outgoing',
    hd: false,
    sim: 1,
    timestamp: buildDaysAgo(1, 16, 40),
    responsePreview: 'Outgoing call · 00:29',
    durationSec: 29,
  },
  {
    id: 'r-8',
    target: '+251790315428',
    location: 'Unknown',
    direction: 'outgoing',
    hd: true,
    sim: 1,
    timestamp: buildDaysAgo(1, 15, 50),
    responsePreview: 'Outgoing call · 00:18',
    durationSec: 18,
  },
  {
    id: 'r-9',
    target: '+251748291056',
    location: 'Unknown',
    direction: 'missed',
    hd: false,
    sim: 1,
    timestamp: buildDaysAgo(1, 15, 12),
    responsePreview: 'Missed call',
  },
  {
    id: 'r-10',
    target: '+251 95 720 4168',
    location: 'Ethiopia',
    direction: 'incoming',
    hd: false,
    hideSimBadge: true,
    sim: 1,
    timestamp: buildDaysAgo(1, 14, 5),
    responsePreview: 'Incoming call · 01:02',
    durationSec: 62,
  },
  {
    id: 'r-11',
    target: '+251735109482',
    location: 'Unknown',
    direction: 'outgoing',
    hd: true,
    sim: 1,
    timestamp: buildDaysAgo(1, 12, 10),
    responsePreview: 'Outgoing call · 00:44',
    durationSec: 44,
  },
  {
    id: 'r-12',
    target: '+251 71 384 6092',
    label: 'Robel Desta',
    location: 'Mobile',
    direction: 'outgoing',
    hd: true,
    sim: 2,
    timestamp: buildDaysAgo(1, 11, 25),
    responsePreview: 'Outgoing call · 01:12',
    durationSec: 72,
  },
  {
    id: 'r-13',
    target: '+251 94 259 1743',
    label: 'Nahom Tesfaye',
    location: 'Ethiopia',
    direction: 'missed',
    hd: false,
    sim: 2,
    timestamp: buildDaysAgo(1, 10, 48),
    responsePreview: 'Missed call',
  },
  {
    id: 'r-14',
    target: '+251 92 731 5504',
    label: 'Mekdes Hailu',
    location: 'Mobile',
    direction: 'missed',
    hd: false,
    sim: 1,
    timestamp: buildDaysAgo(1, 9, 12),
    responsePreview: 'Missed call',
  },
  {
    id: 'r-15',
    target: '+251 98 113 7640',
    location: 'Ethiopia',
    direction: 'missed',
    missedCount: 4,
    hd: false,
    sim: 1,
    timestamp: buildDaysAgo(2, 18, 30),
    responsePreview: '4 missed calls',
  },
  {
    id: 'r-16',
    target: '+251762490315',
    location: 'Unknown',
    direction: 'missed',
    hd: false,
    sim: 1,
    timestamp: buildDaysAgo(3, 16, 20),
    responsePreview: 'Missed call',
  },
  {
    id: 'r-17',
    target: '+251748291056',
    location: 'Unknown',
    direction: 'missed',
    missedCount: 3,
    hd: false,
    sim: 1,
    timestamp: buildDaysAgo(3, 14, 15),
    responsePreview: '3 missed calls',
  },
  {
    id: 'r-18',
    target: '+251719504827',
    location: 'Unknown',
    direction: 'missed',
    hd: false,
    sim: 1,
    timestamp: buildDaysAgo(4, 13, 5),
    responsePreview: 'Missed call',
  },
  {
    id: 'r-19',
    target: '+251783026194',
    location: 'Unknown',
    direction: 'missed',
    missedCount: 2,
    hd: true,
    sim: 1,
    timestamp: buildDaysAgo(4, 10, 42),
    responsePreview: '2 missed calls',
  },
  {
    id: 'r-20',
    target: '+251724881039',
    location: 'Unknown',
    direction: 'missed',
    hd: false,
    sim: 1,
    timestamp: buildDaysAgo(5, 19, 10),
    responsePreview: 'Missed call',
  },
];

export const DEFAULT_APP_STATE: AppState = {
  simProfiles: DEFAULT_SIM_PROFILES,
  bankProfile: DEFAULT_BANK_PROFILE,
  ussdMenus: DEFAULT_USSD_MENUS,
  recents: DEFAULT_RECENTS,
  contacts: DEFAULT_CONTACTS,
  preferences: {
    dtmfSound: true,
    vibrate: true,
    showQuickCodes: true,
    flashForCalls: false,
    autoRecordCalls: false,
    whatsappEnhancement: true,
    identifyUnknownNumbers: true,
    callerIdDisplay: 'fullscreen',
    blockedNumbers: [],
  },
};

export const KEYPAD_KEYS: Array<{ digit: string; letters: string }> = [
  { digit: '1', letters: '' },
  { digit: '2', letters: 'ABC' },
  { digit: '3', letters: 'DEF' },
  { digit: '4', letters: 'GHI' },
  { digit: '5', letters: 'JKL' },
  { digit: '6', letters: 'MNO' },
  { digit: '7', letters: 'PQRS' },
  { digit: '8', letters: 'TUV' },
  { digit: '9', letters: 'WXYZ' },
  { digit: '*', letters: '' },
  { digit: '0', letters: '+' },
  { digit: '#', letters: '' },
];

export function formatDataAmount(mb: number): string {
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2)} GB`;
  }
  return `${Math.round(mb)} MB`;
}

export function isUssdCode(input: string): boolean {
  const trimmed = input.trim();
  return trimmed.startsWith('*') || trimmed.startsWith('#') || trimmed.endsWith('#');
}

export function renderTemplate(
  template: string,
  params: {
    sim: SimProfile;
    otherSim: SimProfile;
    bank?: BankProfile;
    input?: string;
    amount?: number;
    extraVars?: Record<string, string>;
  }
): string {
  const d = new Date();
  const dateStr = d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const timeStr = d.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const ddmmyyyy = `${dd}/${mm}/${yyyy}`;
  const imei1 = params.sim.slot === 1 ? params.sim.imei : params.otherSim.imei;
  const imei2 = params.sim.slot === 2 ? params.sim.imei : params.otherSim.imei;
  const bank = params.bank ?? DEFAULT_BANK_PROFILE;

  let out = template
    .replaceAll('{{sim}}', params.sim.label)
    .replaceAll('{{carrier}}', params.sim.carrier)
    .replaceAll('{{number}}', params.sim.phoneNumber)
    .replaceAll('{{balance}}', params.sim.balance.toFixed(2))
    .replaceAll('{{currency}}', params.sim.currency)
    .replaceAll('{{dataMb}}', String(Math.round(params.sim.dataMb)))
    .replaceAll('{{data}}', formatDataAmount(params.sim.dataMb))
    .replaceAll('{{sms}}', String(params.sim.smsCount))
    .replaceAll('{{imei1}}', imei1)
    .replaceAll('{{imei2}}', imei2)
    .replaceAll('{{bankName}}', bank.bankName)
    .replaceAll('{{bankAccount}}', bank.accountNumber)
    .replaceAll('{{bankSavingsAccount}}', bank.savingsAccount)
    .replaceAll('{{bankBalance}}', bank.balance.toFixed(2))
    .replaceAll('{{bankSavings}}', bank.savingsBalance.toFixed(2))
    .replaceAll('{{bankCurrency}}', bank.currency)
    .replaceAll('{{date}}', dateStr)
    .replaceAll('{{time}}', timeStr)
    .replaceAll('{{ddmmyyyy}}', ddmmyyyy)
    .replaceAll('{{input}}', params.input ?? '')
    .replaceAll('{{amount}}', params.amount !== undefined ? params.amount.toFixed(2) : '0.00');

  if (params.extraVars) {
    for (const [k, v] of Object.entries(params.extraVars)) {
      out = out.replaceAll(`{{${k}}}`, v);
    }
  }
  return out;
}
