import type { Metadata } from 'next';
import Link from 'next/link';

type Locale = 'ru' | 'en';
type DocumentKind = 'offer' | 'privacy';

type Section = { heading: string; paragraphs: string[]; bullets?: string[] };
type LegalDocument = {
  title: string;
  published: string;
  intro: string;
  sections: Section[];
  operatorNote: string;
};

const PRICES = [
  { plan: 'Free', usd: '$0', rub: '0 ₽', periodRu: 'бесплатно', periodEn: 'free' },
  { plan: 'Pro', usd: '$19', rub: '1 600 ₽', periodRu: 'в месяц', periodEn: 'per month' },
  { plan: 'Plus', usd: '$79', rub: '6 600 ₽', periodRu: 'в месяц', periodEn: 'per month' },
  { plan: 'Studio', usd: '$199', rub: '16 600 ₽', periodRu: 'в месяц', periodEn: 'per month' },
];

const DOCUMENTS: Record<Locale, Record<DocumentKind, LegalDocument>> = {
  ru: {
    offer: {
      title: 'Публичная оферта',
      published: 'Дата публикации: 22.11.2026',
      intro: 'Настоящий документ является публичной офертой MindLarp и регулирует условия использования цифрового сервиса MindLarp, включая MindLarp Chat, модели и API.',
      sections: [
        { heading: '1. Общие положения', paragraphs: [
          'Настоящая оферта (далее — «Договор») регулирует отношения между MindLarp (далее — «Исполнитель») и пользователем сервиса (далее — «Заказчик») в связи с предоставлением цифровых товаров и услуг через онлайн-сервис MindLarp (далее — «Сервис»).',
          'Регистрация, оформление заказа, оплата или использование платных функций означают принятие условий Договора. Если Заказчик не согласен с условиями, он должен прекратить использование соответствующих функций Сервиса.',
        ]},
        { heading: '2. Предмет договора', paragraphs: [
          'Исполнитель предоставляет доступ к цифровым функциям Сервиса, включая интерфейс общения с моделями искусственного интеллекта, инструменты и API — в том объёме, который доступен в выбранном тарифе.',
          'Конкретный состав функций, лимиты, стоимость, срок и иные условия указываются на страницах Сервиса и до подтверждения оплаты. Функции могут изменяться и дополняться.',
        ]},
        { heading: '3. Порядок предоставления услуг', paragraphs: [
          'После успешного подтверждения оплаты доступ к выбранному платному тарифу предоставляется средствами Сервиса. Срок подписки и дата следующего продления, если оно предусмотрено, показываются Заказчику при оформлении заказа.',
          'Заказчик самостоятельно обеспечивает наличие совместимого устройства, программного обеспечения и доступа к сети Интернет.',
        ]},
        { heading: '4. Стоимость, оплата и возвраты', paragraphs: [
          'Стоимость подписок указана ниже. Цены в долларах США и рублях публикуются одновременно; валюта списания, итоговая сумма и применимые комиссии подтверждаются до оплаты.',
          'Тариф Free предоставляется без оплаты. Тарифы Pro, Plus и Studio являются ежемесячными подписками. Оплата производится через платёжные способы, доступные в Сервисе на момент оформления заказа.',
          'Возвраты осуществляются в соответствии с применимым законодательством. При технической проблеме Заказчик может обратиться в поддержку для проверки обстоятельств и решения вопроса о восстановлении доступа или возврате в предусмотренных законом случаях.',
        ]},
        { heading: '5. Права и обязанности Заказчика', paragraphs: [
          'Заказчик обязуется использовать Сервис законным способом, предоставлять достоверные данные и соблюдать права третьих лиц.',
          'Запрещается использовать Сервис для мошенничества, нарушения законодательства, распространения вредоносного программного обеспечения, нарушения прав третьих лиц, обхода технических ограничений или вмешательства в работу Сервиса.',
        ]},
        { heading: '6. Интеллектуальная собственность', paragraphs: [
          'Сервис, его программное обеспечение, дизайн, товарные обозначения, документация и материалы защищаются применимым законодательством об интеллектуальной собственности.',
          'Оплата подписки предоставляет право пользоваться соответствующими функциями в пределах выбранного тарифа, но сама по себе не передаёт Заказчику исключительные права на Сервис или его компоненты. Заказчик отвечает за наличие прав на передаваемые им материалы.',
        ]},
        { heading: '7. Права Исполнителя', paragraphs: [
          'Исполнитель вправе временно ограничивать доступ для технического обслуживания, обновлений и устранения неисправностей.',
          'При нарушении Договора или применимого законодательства Исполнитель вправе ограничить или прекратить доступ к соответствующим функциям. Исполнитель может изменять функциональность и тарифы; изменения цены применяются к будущим заказам или периодам продления после публикации обновлённых условий.',
        ]},
        { heading: '8. Ответственность', paragraphs: [
          'Исполнитель принимает разумные меры для поддержания работы Сервиса, но не гарантирует его бесперебойную доступность или достижение конкретного результата, если такая гарантия прямо не согласована.',
          'В пределах, допускаемых законом, Исполнитель не отвечает за сбои, вызванные третьими лицами, сетями связи, платёжной инфраструктурой или обстоятельствами вне разумного контроля Исполнителя. Ничто в Договоре не ограничивает права потребителя, которые нельзя ограничить по закону.',
        ]},
        { heading: '9. Конфиденциальность', paragraphs: [
          'Обработка персональных данных осуществляется в соответствии с Политикой конфиденциальности MindLarp, опубликованной в Сервисе.',
        ]},
        { heading: '10. Заключительные положения', paragraphs: [
          'Актуальная редакция Договора публикуется на сайте MindLarp. Продолжение использования платных функций после вступления изменений в силу означает согласие с новой редакцией в той мере, в какой это допускается применимым законодательством.',
          'По вопросам работы Сервиса Заказчик может обратиться по адресу mindlarp.inbox@gmail.com.',
        ]},
      ],
      operatorNote: 'Оператор сервиса использует бренд MindLarp. До юридического использования документа необходимо дополнить его полным юридическим наименованием Исполнителя, регистрационными сведениями и адресом, а также проверить применимое к деятельности законодательство.',
    },
    privacy: {
      title: 'Политика конфиденциальности',
      published: 'Дата публикации: 22.11.2026',
      intro: 'Настоящая Политика описывает, какие данные могут обрабатываться при использовании MindLarp, для каких целей и какими способами они защищаются.',
      sections: [
        { heading: '1. Общие положения', paragraphs: [
          'Политика конфиденциальности (далее — «Политика») определяет порядок сбора, использования, хранения, передачи и защиты информации пользователей онлайн-сервиса MindLarp (далее — «Сервис»).',
          'Используя Сервис, пользователь подтверждает, что ознакомился с Политикой. Обработка осуществляется на основаниях и в пределах, предусмотренных применимым законодательством.',
        ]},
        { heading: '2. Какие данные обрабатываются', paragraphs: ['В зависимости от используемых функций MindLarp может обрабатывать следующие категории данных:'], bullets: [
          'данные учётной записи: имя, адрес электронной почты, идентификаторы аккаунта и иные предоставленные контактные сведения;',
          'данные использования: запросы к сервису, сообщения, загруженные пользователем материалы и результаты работы функций;',
          'данные подписок и заказов: выбранный тариф, сумма, валюта, статус и идентификатор транзакции;',
          'технические сведения: тип устройства и браузера, IP-адрес, журналы событий, сведения о производительности и диагностике;',
          'обращения в поддержку и информация, которую пользователь добровольно указывает в таких обращениях.',
        ]},
        { heading: '3. Цели обработки', paragraphs: ['Данные могут обрабатываться для:'], bullets: [
          'регистрации, аутентификации и управления учётной записью;',
          'предоставления функций чата, моделей, API и других заказанных услуг;',
          'расчёта и контроля лимитов, обработки платежей и управления подписками;',
          'ответов на обращения, технической поддержки и уведомлений о работе Сервиса;',
          'обеспечения безопасности, предотвращения мошенничества и расследования сбоев;',
          'улучшения надёжности и производительности Сервиса, а также выполнения требований закона.',
        ]},
        { heading: '4. Правовые основания', paragraphs: [
          'В зависимости от ситуации обработка осуществляется на основании согласия пользователя, необходимости исполнения договора, соблюдения юридических обязанностей или иных законных оснований, предусмотренных применимым законодательством.',
        ]},
        { heading: '5. Передача данных третьим лицам', paragraphs: [
          'MindLarp не продаёт персональные данные пользователей. Данные могут передаваться поставщикам хостинга, инфраструктуры, аутентификации, обработки моделей искусственного интеллекта, платёжным и техническим поставщикам — только в объёме, необходимом для работы соответствующих функций.',
          'Такие поставщики могут обрабатывать данные в странах, где расположена их инфраструктура. Передача осуществляется с учётом применимых требований к защите данных. Государственным органам данные предоставляются только в случаях и порядке, предусмотренных законом.',
        ]},
        { heading: '6. Платёжные данные', paragraphs: [
          'Банковские карты и платёжные реквизиты могут обрабатываться непосредственно выбранным платёжным провайдером. MindLarp не запрашивает у пользователя пароли, CVC-коды или одноразовые коды подтверждения и не хранит полные реквизиты карты, если иное прямо не следует из используемой платёжной инфраструктуры.',
        ]},
        { heading: '7. Хранение и защита данных', paragraphs: [
          'Данные хранятся не дольше, чем это необходимо для целей обработки, исполнения договора, обеспечения безопасности или соблюдения требований закона. Сроки могут зависеть от категории данных и требований к хранению финансовых и технических записей.',
          'MindLarp применяет разумные технические и организационные меры для защиты данных от утраты, изменения, раскрытия и несанкционированного доступа. Ни один способ передачи или хранения информации не может гарантировать абсолютную безопасность.',
        ]},
        { heading: '8. Права пользователя', paragraphs: [
          'В случаях, предусмотренных законом, пользователь может запросить доступ к своим данным, их исправление, удаление, ограничение обработки или воспользоваться иными применимыми правами. Для обработки запроса может потребоваться подтверждение владения учётной записью.',
          'Запросы направляются на mindlarp.inbox@gmail.com. Удаление отдельных данных может быть ограничено, если их дальнейшее хранение требуется законом или необходимо для защиты законных прав.',
        ]},
        { heading: '9. Изменение Политики', paragraphs: [
          'Политика может обновляться при изменении Сервиса, способов обработки данных или применимого законодательства. Актуальная версия публикуется на сайте MindLarp с датой публикации или обновления.',
        ]},
        { heading: '10. Контактная информация', paragraphs: [
          'По вопросам конфиденциальности и обработки данных можно обратиться по адресу mindlarp.inbox@gmail.com.',
        ]},
      ],
      operatorNote: 'Оператор сервиса использует бренд MindLarp. До юридического использования документа необходимо дополнить его полным юридическим наименованием оператора, регистрационными сведениями, адресом и применимыми сведениями о трансграничной обработке данных.',
    },
    },
  en: {
    offer: {
      title: 'Public Offer',
      published: 'Publication date: 22 November 2026',
      intro: 'This document is the public offer of MindLarp and governs the use of the MindLarp digital service, including MindLarp Chat, models, and API.',
      sections: [
        { heading: '1. General provisions', paragraphs: [
          'This public offer (the “Agreement”) governs the relationship between MindLarp (the “Provider”) and the user of the service (the “Customer”) in connection with the digital products and services made available through the MindLarp online service (the “Service”).',
          'Registering, placing an order, making a payment, or using paid features constitutes acceptance of this Agreement. If the Customer does not agree, they must stop using the relevant Service features.',
        ]},
        { heading: '2. Scope of the Agreement', paragraphs: [
          'The Provider grants access to the digital features of the Service, including AI model chat interfaces, tools, and API functionality, to the extent available under the selected plan.',
          'The features, limits, price, term, and other conditions of a product or service are displayed in the Service before an order is confirmed. Features may be updated or supplemented.',
        ]},
        { heading: '3. Service delivery', paragraphs: [
          'After payment is successfully confirmed, access to the selected paid plan is provided through the Service. The subscription term and next renewal date, where applicable, are shown to the Customer during checkout.',
          'The Customer is responsible for having a compatible device, software, and Internet connection.',
        ]},
        { heading: '4. Prices, payment, and refunds', paragraphs: [
          'Subscription prices are listed below. USD and RUB prices are published together; the charge currency, final amount, and any applicable fees are confirmed before payment.',
          'The Free plan is provided at no charge. Pro, Plus, and Studio are monthly subscriptions. Payment is made using the payment methods available in the Service at the time the order is placed.',
          'Refunds are handled in accordance with applicable law. If a technical issue occurs, the Customer may contact support so the circumstances can be reviewed and access restored or a refund considered where required by law.',
        ]},
        { heading: '5. Customer rights and responsibilities', paragraphs: [
          'The Customer must use the Service lawfully, provide accurate information, and respect the rights of third parties.',
          'The Customer must not use the Service for fraud, unlawful activity, distribution of malware, infringement of third-party rights, circumvention of technical restrictions, or interference with the operation of the Service.',
        ]},
        { heading: '6. Intellectual property', paragraphs: [
          'The Service, its software, design, marks, documentation, and materials are protected by applicable intellectual-property laws.',
          'A subscription grants the right to use the relevant features within the selected plan; it does not transfer ownership of the Service or its components. The Customer is responsible for having the rights necessary to submit materials to the Service.',
        ]},
        { heading: '7. Provider rights', paragraphs: [
          'The Provider may temporarily restrict access for maintenance, updates, or troubleshooting.',
          'The Provider may restrict or terminate access to relevant features if this Agreement or applicable law is breached. The Provider may change Service functionality and plans; price changes apply to future orders or renewal periods after the updated terms are published.',
        ]},
        { heading: '8. Liability', paragraphs: [
          'The Provider takes reasonable steps to maintain the Service but does not guarantee uninterrupted availability or a particular result unless expressly agreed.',
          'To the extent permitted by law, the Provider is not responsible for failures caused by third parties, communication networks, payment infrastructure, or circumstances beyond the Provider’s reasonable control. Nothing in this Agreement limits consumer rights that cannot legally be excluded.',
        ]},
        { heading: '9. Privacy', paragraphs: [
          'Personal data is processed in accordance with the MindLarp Privacy Policy published within the Service.',
        ]},
        { heading: '10. Final provisions', paragraphs: [
          'The current version of this Agreement is published on the MindLarp website. Continued use of paid features after changes take effect constitutes acceptance of the updated version to the extent permitted by applicable law.',
          'For Service-related questions, the Customer may contact mindlarp.inbox@gmail.com.',
        ]},
      ],
      operatorNote: 'The service operates under the MindLarp brand. Before this document is used as a final legal instrument, add the Provider’s full legal name, registration details, and registered address, and verify the laws applicable to the business.',
    },
    privacy: {
      title: 'Privacy Policy',
      published: 'Publication date: 22 November 2026',
      intro: 'This Policy explains what information may be processed when using MindLarp, why it is processed, and how it is protected.',
      sections: [
        { heading: '1. General provisions', paragraphs: [
          'This Privacy Policy (the “Policy”) describes how information about users of the MindLarp online service (the “Service”) may be collected, used, stored, disclosed, and protected.',
          'By using the Service, the user acknowledges this Policy. Processing takes place on the grounds and within the limits permitted by applicable law.',
        ]},
        { heading: '2. Categories of data', paragraphs: ['Depending on the features used, MindLarp may process the following categories of information:'], bullets: [
          'account information: name, email address, account identifiers, and other contact details provided by the user;',
          'usage data: prompts, messages, files submitted by the user, and outputs generated through Service features;',
          'subscription and order data: selected plan, amount, currency, payment status, and transaction identifier;',
          'technical information: device and browser type, IP address, event logs, performance data, and diagnostics;',
          'support communications and information the user voluntarily includes in a support request.',
        ]},
        { heading: '3. Purposes of processing', paragraphs: ['Information may be processed to:'], bullets: [
          'register users, authenticate them, and manage accounts;',
          'provide chat, model, API, and other requested Service features;',
          'calculate and enforce usage limits, process payments, and manage subscriptions;',
          'respond to support requests and send operational Service notices;',
          'maintain security, prevent fraud, and investigate technical incidents;',
          'improve Service reliability and performance and comply with legal obligations.',
        ]},
        { heading: '4. Legal bases', paragraphs: [
          'Depending on the circumstances, processing is based on the user’s consent, the need to perform a contract, compliance with legal obligations, or another lawful basis available under applicable law.',
        ]},
        { heading: '5. Sharing with third parties', paragraphs: [
          'MindLarp does not sell users’ personal data. Information may be shared with hosting, infrastructure, authentication, AI inference, payment, and technical service providers only to the extent necessary to operate the relevant features.',
          'Those providers may process information in countries where their infrastructure is located. Transfers are made subject to applicable data-protection requirements. Information is disclosed to public authorities only where and as required by law.',
        ]},
        { heading: '6. Payment information', paragraphs: [
          'Bank-card details and other payment credentials may be processed directly by the selected payment provider. MindLarp does not ask users to disclose passwords, CVC codes, or one-time verification codes, and does not store full card details unless this is expressly required by the payment infrastructure in use.',
        ]},
        { heading: '7. Retention and security', paragraphs: [
          'Information is retained no longer than necessary for the purposes described in this Policy, performance of the contract, security, or compliance with legal requirements. Retention periods may differ by data category and by requirements for financial or technical records.',
          'MindLarp uses reasonable technical and organisational measures to protect information against loss, alteration, disclosure, and unauthorised access. No method of transmission or storage can guarantee absolute security.',
        ]},
        { heading: '8. User rights', paragraphs: [
          'Where provided by law, users may request access to their personal data, correction, deletion, restriction of processing, or exercise other applicable rights. We may need to verify account ownership before responding.',
          'Requests may be sent to mindlarp.inbox@gmail.com. Some information may need to be retained where required by law or necessary to protect legal rights.',
        ]},
        { heading: '9. Changes to this Policy', paragraphs: [
          'This Policy may be updated when the Service, data-processing practices, or applicable law changes. The current version is published on the MindLarp website with its publication or update date.',
        ]},
        { heading: '10. Contact', paragraphs: [
          'Questions about privacy or data processing may be sent to mindlarp.inbox@gmail.com.',
        ]},
      ],
      operatorNote: 'The service operates under the MindLarp brand. Before this document is used as a final legal instrument, add the operator’s full legal name, registration details, registered address, and any required information about international data transfers.',
    },
  },
};

export function generateStaticParams() {
  return [
    { locale: 'ru', document: 'offer' },
    { locale: 'ru', document: 'privacy' },
    { locale: 'en', document: 'offer' },
    { locale: 'en', document: 'privacy' },
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; document: string }>;
}): Promise<Metadata> {
  const { locale, document } = await params;
  const validLocale: Locale = locale === 'en' ? 'en' : 'ru';
  const validDocument: DocumentKind = document === 'privacy' ? 'privacy' : 'offer';
  return { title: `${DOCUMENTS[validLocale][validDocument].title} · MindLarp` };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ locale: string; document: string }>;
}) {
  const { locale, document } = await params;
  const lang: Locale = locale === 'en' ? 'en' : 'ru';
  const kind: DocumentKind = document === 'privacy' ? 'privacy' : 'offer';
  const doc = DOCUMENTS[lang][kind];
  const isRu = lang === 'ru';

  return (
    <main className="subpage-main">
      <article className="mx-auto w-full max-w-4xl">
        <div className="subpage-hero">
          <p className="text-xs uppercase tracking-[0.18em] text-[#9a9a9a]">MindLarp · Legal</p>
          <h1 className="subpage-title">{doc.title}</h1>
          <p className="text-sm text-[#9a9a9a]">{doc.published}</p>
          <p className="lede max-w-3xl">{doc.intro}</p>
          <nav className="flex flex-wrap gap-4 text-sm text-[#9a9a9a]" aria-label="Language and document versions">
            <Link href={`/legal/${lang}/${kind === 'offer' ? 'privacy' : 'offer'}`} className="hover:text-white">
              {isRu ? (kind === 'offer' ? 'Политика конфиденциальности' : 'Публичная оферта') : (kind === 'offer' ? 'Privacy Policy' : 'Public Offer')}
            </Link>
            <Link href={`/legal/${lang === 'ru' ? 'en' : 'ru'}/${kind}`} className="hover:text-white">
              {isRu ? 'English version' : 'Русская версия'}
            </Link>
          </nav>
        </div>

        {kind === 'offer' && (
          <section className="glass-panel p-6 sm:p-8 mb-6">
            <h2 className="text-lg font-medium text-white mb-4">{isRu ? 'Тарифы подписки' : 'Subscription plans'}</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead><tr className="border-b border-white/15 text-[#9a9a9a]">
                  <th className="py-3 pr-4">{isRu ? 'Тариф' : 'Plan'}</th>
                  <th className="py-3 px-4">USD</th>
                  <th className="py-3 px-4">RUB</th>
                  <th className="py-3 pl-4">{isRu ? 'Период' : 'Billing period'}</th>
                </tr></thead>
                <tbody className="divide-y divide-white/10 text-[#d8d8d8]">
                  {PRICES.map((price) => (
                    <tr key={price.plan}>
                      <td className="py-3 pr-4 font-medium text-white">{price.plan}</td>
                      <td className="py-3 px-4 tabular-nums">{price.usd}</td>
                      <td className="py-3 px-4 tabular-nums">{price.rub}</td>
                      <td className="py-3 pl-4">{isRu ? price.periodRu : price.periodEn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <div className="space-y-6">
          {doc.sections.map((section) => (
            <section key={section.heading} className="glass-panel p-6 sm:p-8">
              <h2 className="text-lg font-medium text-white mb-3">{section.heading}</h2>
              <div className="space-y-3 text-sm leading-relaxed text-[#d8d8d8]">
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {section.bullets && (
                  <ul className="list-disc space-y-2 pl-5">
                    {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>

        <aside className="mt-6 rounded-lg border border-amber-500/30 bg-amber-500/5 p-5 text-sm leading-relaxed text-[#d8d8d8]">
          <p className="font-medium text-white mb-1">{isRu ? 'Информация для завершения документа' : 'Information required to finalise this document'}</p>
          <p>{doc.operatorNote}</p>
        </aside>

        <p className="mt-6 text-sm text-[#9a9a9a]">
          {isRu ? 'Контакт: ' : 'Contact: '}
          <a href="mailto:mindlarp.inbox@gmail.com" className="text-white hover:underline">mindlarp.inbox@gmail.com</a>
        </p>
      </article>
    </main>
  );
}
