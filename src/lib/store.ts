export interface Project {
  id: string;
  name: string;
  client: string;
  progress: number;
  requestCount: number;
  estimatedDays: number;
  createdAt: string;
}

export interface Message {
  id: string;
  projectId: string;
  sender: 'client' | 'studio' | 'ai';
  senderName: string;
  content: string;
  sentAt: string;
  deliverAt: string;
}

export interface ApprovalRequest {
  id: string;
  projectId: string;
  description: string;
  approvers: string[];
  approved: string[];
  status: 'pending' | 'approved' | 'expired';
  createdAt: string;
  expiresAt: string;
}

export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'textarea';
  value: string;
  depth: number;
  parentId: string | null;
  childrenIds: string[];
  spawned: boolean;
}

export const FAKE_USERS = [
  'aleksei_k', 'marina_v', 'dmitry_p', 'olga_s', 'ivan_r',
  'natasha_m', 'sergey_b', 'anna_t', 'pavel_n', 'julia_c',
  'roman_zh', 'katerina_v', 'mikhail_g', 'svetlana_f', 'andrey_k',
];

export const AI_PHRASES = [
  'Берём в спринт! 🚀',
  'Уточним у команды, ответим в ближайшее время.',
  'Это интересный кейс — обсудим на следующем стендапе.',
  'Приоритизируем в беклоге.',
  'Отличное замечание! Фиксируем в задачи.',
  'Команда уже занимается этим вопросом.',
  'Передаю профильному специалисту.',
  'Это находится в скоупе текущего спринта.',
  'Согласовываем с product owner.',
  'Анализируем технические возможности реализации.',
  'Смотрим на это с позиции бизнес-ценности.',
  'Важное замечание! Включим в план следующего квартала.',
  'MVP готов — осталось только реализовать.',
  'Синхронизируемся с заказчиком по этому пункту.',
  'Технический долг учтён в роадмапе.',
];

const FIELD_LABELS_BY_DEPTH: string[][] = [
  ['Название проекта', 'Бюджет (руб.)', 'Срок сдачи'],
  ['Обоснование бюджета', 'Юридическое лицо заказчика', 'Контактное лицо', 'Технический директор', 'Финансовый директор', 'Согласующий руководитель'],
  ['ИНН заказчика', 'КПП заказчика', 'ОГРН заказчика', 'Банковские реквизиты', 'Юридический адрес', 'Фактический адрес', 'Почтовый адрес', 'Email для счетов', 'Email для актов', 'Email для договоров', 'Телефон приёмной', 'Телефон бухгалтерии'],
  ['Обоснование юридического адреса', 'Причина расхождения адресов', 'Подтверждение ОГРН', 'Нотариально заверенная копия устава', 'Решение учредителей №___', 'Доверенность №___', 'Паспорт ответственного лица (серия)', 'Паспорт ответственного лица (номер)', 'Паспорт (кем выдан)', 'Паспорт (дата выдачи)', 'Паспорт (код подразделения)', 'Адрес прописки по паспорту', 'СНИЛС ответственного лица', 'Согласие на обработку персональных данных'],
  ['Заверение что СНИЛС действителен', 'Подтверждение согласия на обработку', 'ФИО свидетеля согласия', 'Контакт свидетеля', 'Нотариус, заверивший согласие', 'Адрес нотариуса', 'Лицензия нотариуса', 'Срок действия лицензии'],
  ['Подтверждение срока лицензии нотариуса', 'Контакт нотариальной палаты', 'Регистрационный номер в палате', 'Дата регистрации в палате', 'Причина обращения именно к этому нотариусу'],
];

let fieldCounter = 0;

function getFieldLabel(depth: number, index: number): string {
  const labels = FIELD_LABELS_BY_DEPTH[depth] || FIELD_LABELS_BY_DEPTH[FIELD_LABELS_BY_DEPTH.length - 1];
  return labels[index % labels.length] + (depth > 2 ? ` (уточнение ${Math.floor(index / labels.length) + 1})` : '');
}

// In-memory store — persists for the lifetime of the dev server process
class Store {
  projects: Project[] = [
    { id: 'p1', name: 'Редизайн главной страницы', client: 'IPS INC.', progress: 67, requestCount: 0, estimatedDays: 14, createdAt: new Date().toISOString() },
    { id: 'p2', name: 'Интеграция платёжной системы', client: 'IPS INC.', progress: 43, requestCount: 0, estimatedDays: 30, createdAt: new Date().toISOString() },
    { id: 'p3', name: 'Мобильное приложение v2.0', client: 'IPS INC.', progress: 89, requestCount: 0, estimatedDays: 7, createdAt: new Date().toISOString() },
  ];

  messages: Message[] = [];
  approvals: ApprovalRequest[] = [];
  formFields: Map<string, FormField> = new Map();
  rootFieldIds: string[] = [];

  constructor() {
    // Seed initial form fields
    for (let i = 0; i < 3; i++) {
      const id = `f_root_${i}`;
      this.formFields.set(id, {
        id,
        label: getFieldLabel(0, i),
        type: 'text',
        value: '',
        depth: 0,
        parentId: null,
        childrenIds: [],
        spawned: false,
      });
      this.rootFieldIds.push(id);
    }
  }

  getRandomApprovers(): string[] {
    return [...FAKE_USERS].sort(() => Math.random() - 0.5).slice(0, 3);
  }

  getAIPhrase(): string {
    return AI_PHRASES[Math.floor(Math.random() * AI_PHRASES.length)];
  }

  submitProjectRequest(projectId: string): Project | null {
    const project = this.projects.find(p => p.id === projectId);
    if (!project) return null;

    const drop = Math.floor(Math.random() * 11) + 5; // 5-15%
    project.progress = project.progress - drop;
    project.requestCount += 1;
    project.estimatedDays = Math.floor(project.estimatedDays * (1.5 + Math.random()));

    // Create approval request for the change
    const approval: ApprovalRequest = {
      id: `apr_${Date.now()}`,
      projectId,
      description: `Изменение требований к проекту "${project.name}"`,
      approvers: this.getRandomApprovers(),
      approved: [],
      status: 'pending',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(), // expires in 5 min
    };
    this.approvals.push(approval);

    return project;
  }

  sendMessage(projectId: string, content: string, sender: 'client' | 'studio', senderName: string): { userMsg: Message; aiMsg: Message } {
    const delayMs = Math.floor(Math.random() * (3 * 24 * 60 * 60 * 1000 - 60 * 1000) + 60 * 1000);
    const now = new Date();

    const userMsg: Message = {
      id: `msg_${Date.now()}_u`,
      projectId,
      sender,
      senderName,
      content,
      sentAt: now.toISOString(),
      deliverAt: new Date(now.getTime() + delayMs).toISOString(),
    };
    this.messages.push(userMsg);

    // AI instantly "responds" but also with a delay
    const aiDelay = Math.floor(Math.random() * (2 * 24 * 60 * 60 * 1000 - 30 * 1000) + 30 * 1000);
    const aiMsg: Message = {
      id: `msg_${Date.now()}_ai`,
      projectId,
      sender: 'ai',
      senderName: 'MAXWELL AI-менеджер',
      content: this.getAIPhrase(),
      sentAt: now.toISOString(),
      deliverAt: new Date(now.getTime() + aiDelay).toISOString(),
    };
    this.messages.push(aiMsg);

    return { userMsg, aiMsg };
  }

  spawnFormFields(parentId: string): FormField[] {
    const parent = this.formFields.get(parentId);
    if (!parent || parent.spawned || parent.depth >= 5) return [];

    parent.spawned = true;
    const newFields: FormField[] = [];

    for (let i = 0; i < 2; i++) {
      fieldCounter++;
      const id = `f_${fieldCounter}`;
      const childIndex = parent.childrenIds.length + i;
      const field: FormField = {
        id,
        label: getFieldLabel(parent.depth + 1, childIndex + (fieldCounter % 8)),
        type: 'text',
        value: '',
        depth: parent.depth + 1,
        parentId,
        childrenIds: [],
        spawned: false,
      };
      this.formFields.set(id, field);
      parent.childrenIds.push(id);
      newFields.push(field);
    }

    return newFields;
  }

  getDeliveredMessages(projectId: string): Message[] {
    const now = new Date();
    return this.messages
      .filter(m => m.projectId === projectId && new Date(m.deliverAt) <= now)
      .sort((a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime());
  }

  getPendingMessages(projectId: string): Message[] {
    const now = new Date();
    return this.messages
      .filter(m => m.projectId === projectId && new Date(m.deliverAt) > now)
      .sort((a, b) => new Date(a.deliverAt).getTime() - new Date(b.deliverAt).getTime());
  }

  approveRequest(approvalId: string, username: string): ApprovalRequest | null {
    const approval = this.approvals.find(a => a.id === approvalId);
    if (!approval) return null;

    if (!approval.approved.includes(username)) {
      approval.approved.push(username);
    }
    if (approval.approved.length >= 3) {
      approval.status = 'approved';
    }

    // Check expiry
    if (new Date(approval.expiresAt) < new Date()) {
      approval.status = 'expired';
      // Reassign new approvers and reset
      approval.approvers = this.getRandomApprovers();
      approval.approved = [];
      approval.status = 'pending';
      approval.expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    }

    return approval;
  }

  getAllFormFields(): { fields: FormField[]; rootIds: string[] } {
    return {
      fields: Array.from(this.formFields.values()),
      rootIds: this.rootFieldIds,
    };
  }

  getTotalFieldCount(): number {
    return this.formFields.size;
  }
}

// Singleton — module-level persistence in Next.js dev
declare global {
  // eslint-disable-next-line no-var
  var __seamlessStore: Store | undefined;
}

export const store: Store = global.__seamlessStore ?? (global.__seamlessStore = new Store());
