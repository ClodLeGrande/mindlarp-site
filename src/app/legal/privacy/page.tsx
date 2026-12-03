import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy / Политика конфиденциальности',
  description: 'MindLarp privacy policy in Russian and English.',
};

export default function PrivacyPage() {
  return (
    <main className="subpage-main">
      <section className="subpage-hero">
        <p className="label mb-2">LEGAL · 22.11.2026</p>
        <h1 className="subpage-title">Privacy Policy <em>/ Политика конфиденциальности</em></h1>
        <p className="lede">Publication date / Дата публикации: 22 November 2026 / 22 ноября 2026</p>
      </section>

      <div className="glass-panel p-5 sm:p-7 mb-8 text-sm leading-relaxed text-[#e2e2e2]">
        <strong className="text-white">Publication note / Примечание к публикации.</strong>{' '}
        This is a working draft. The operator's full legal identity, address, applicable jurisdiction and data-retention
        periods must be confirmed before this policy is treated as final. / Это рабочая редакция. До утверждения политики
        необходимо подтвердить юридические данные оператора, адрес, применимую юрисдикцию и сроки хранения данных.
      </div>

      <article className="glass-panel p-6 sm:p-9 space-y-8 text-sm leading-7 text-[#d8d8d8]">
        <section>
          <h2 className="text-xl text-white mb-3">РУССКАЯ ВЕРСИЯ</h2>
          <p><strong>Политика конфиденциальности MindLarp</strong></p>
          <p>Дата публикации: 22.11.2026. Оператор: MindLarp. Полное юридическое наименование и адрес оператора: [указать]. Контакт по вопросам данных: mindlarp.inbox@gmail.com.</p>
          <h3 className="text-white font-semibold mt-5">1. Общие положения</h3>
          <p>Политика описывает, какие данные могут обрабатываться при использовании сайта MindLarp, MindLarp Chat и API, для чего они используются и как пользователь может направить запрос. Объём обработки зависит от используемых функций и применимого законодательства.</p>
          <h3 className="text-white font-semibold mt-5">2. Какие данные обрабатываются</h3>
          <ul className="list-disc pl-6 space-y-1">
            <li>данные аккаунта: адрес электронной почты, отображаемое имя и внутренние идентификаторы;</li>
            <li>содержимое, которое пользователь отправляет сервису: сообщения, запросы, загруженные файлы, проекты и результаты;</li>
            <li>данные об использовании: выбранные модели, события запросов, объём использования, ошибки и время обращений;</li>
            <li>технические сведения: тип браузера и устройства, IP-адрес, журналы безопасности и диагностики;</li>
            <li>данные о заказах и оплате: выбранный тариф, сумма, валюта, статус и идентификатор транзакции;</li>
            <li>переписка со службой поддержки.</li>
          </ul>
          <h3 className="text-white font-semibold mt-5">3. Цели обработки</h3>
          <p>Данные используются для создания и защиты аккаунта, предоставления функций сервиса, обработки запросов, учёта лимитов и подписок, поддержки пользователей, предотвращения злоупотреблений, диагностики ошибок, улучшения надёжности и выполнения обязательных требований закона.</p>
          <h3 className="text-white font-semibold mt-5">4. Cookies и похожие технологии</h3>
          <p>Сервис может использовать необходимые cookies и аналогичные технологии для входа, поддержания сессии, защиты аккаунта и сохранения обязательных настроек. Блокировка таких cookies может нарушить вход или работу отдельных функций. Настройки cookies можно контролировать средствами браузера.</p>
          <h3 className="text-white font-semibold mt-5">5. Основания обработки</h3>
          <p>В зависимости от ситуации обработка может быть необходима для предоставления запрошенной услуги, выполнения договора, соблюдения закона, защиты законных интересов сервиса или осуществляться на основании согласия пользователя. Конкретное основание определяется с учётом применимого законодательства.</p>
          <h3 className="text-white font-semibold mt-5">6. Передача данных</h3>
          <p>Для работы сервиса данные могут обрабатываться поставщиками инфраструктуры, хостинга, авторизации, ИИ-моделей, мониторинга и платёжными провайдерами. Им передаётся только информация, необходимая для соответствующей функции. Передача государственным органам возможна только при наличии законного основания. MindLarp не продаёт персональные данные пользователей.</p>
          <h3 className="text-white font-semibold mt-5">7. Платёжная информация</h3>
          <p>Платёжные операции могут обрабатываться сторонним провайдером по его правилам. MindLarp может получать сведения о статусе, сумме, валюте и идентификаторе транзакции для учёта заказа и предоставления доступа. Полные реквизиты банковской карты и секретные платёжные коды не должны передаваться в чат MindLarp или храниться в его базе данных.</p>
          <h3 className="text-white font-semibold mt-5">8. Сроки хранения и безопасность</h3>
          <p>Данные хранятся столько, сколько необходимо для заявленных целей, работы аккаунта, разрешения споров и выполнения обязательных требований. Сервис применяет разумные технические и организационные меры защиты, однако ни один способ передачи или хранения данных не может гарантировать абсолютную безопасность.</p>
          <h3 className="text-white font-semibold mt-5">9. Права пользователя</h3>
          <p>В зависимости от применимого законодательства пользователь может запросить доступ к своим данным, их исправление, удаление, ограничение обработки, перенос или отозвать согласие, если обработка основана на согласии. Для этого напишите на mindlarp.inbox@gmail.com. Перед выполнением запроса оператор может попросить подтвердить владение аккаунтом.</p>
          <h3 className="text-white font-semibold mt-5">10. Изменения и контакты</h3>
          <p>Политика может обновляться при изменении сервиса или требований закона. Актуальная версия публикуется на сайте с датой публикации. Вопросы и запросы по персональным данным: mindlarp.inbox@gmail.com.</p>
        </section>

        <div className="hairline-divider" />

        <section>
          <h2 className="text-xl text-white mb-3">ENGLISH VERSION</h2>
          <p><strong>MindLarp Privacy Policy</strong></p>
          <p>Publication date: 22 November 2026. Operator: MindLarp. Full legal name and address of the operator: [to be provided]. Data protection contact: mindlarp.inbox@gmail.com.</p>
          <h3 className="text-white font-semibold mt-5">1. General</h3>
          <p>This policy explains what information may be processed when using the MindLarp website, MindLarp Chat and API, why it is used and how users can submit a request. The scope of processing depends on the features used and applicable law.</p>
          <h3 className="text-white font-semibold mt-5">2. Information we may process</h3>
          <ul className="list-disc pl-6 space-y-1">
            <li>account details, such as email address, display name and internal account identifiers;</li>
            <li>content submitted to the service, including messages, prompts, uploaded files, projects and generated outputs;</li>
            <li>usage information, such as selected models, request events, usage volume, errors and timestamps;</li>
            <li>technical information, including browser and device type, IP address, security and diagnostic logs;</li>
            <li>order and payment metadata, such as selected plan, amount, currency, transaction status and transaction identifier;</li>
            <li>communications with customer support.</li>
          </ul>
          <h3 className="text-white font-semibold mt-5">3. Purposes</h3>
          <p>Information is used to create and secure accounts, provide service features, process requests, apply usage and subscription limits, support users, prevent abuse, diagnose errors, improve reliability and meet mandatory legal requirements.</p>
          <h3 className="text-white font-semibold mt-5">4. Cookies and similar technologies</h3>
          <p>The service may use essential cookies and similar technologies for authentication, session continuity, account security and required preferences. Blocking these cookies may affect sign-in or certain features. Cookie settings can be managed through the browser.</p>
          <h3 className="text-white font-semibold mt-5">5. Legal bases</h3>
          <p>Depending on the circumstances, processing may be necessary to provide a requested service, perform a contract, comply with law, protect legitimate interests of the service or rely on user consent. The applicable basis is determined under relevant law.</p>
          <h3 className="text-white font-semibold mt-5">6. Sharing</h3>
          <p>Service providers supporting infrastructure, hosting, authentication, AI models, monitoring and payment processing may process information to provide their respective functions. Only information needed for that function should be shared. Disclosure to public authorities occurs only where there is a lawful basis. MindLarp does not sell users' personal data.</p>
          <h3 className="text-white font-semibold mt-5">7. Payment information</h3>
          <p>Payment transactions may be processed by a third-party provider under its own terms. MindLarp may receive transaction status, amount, currency and transaction identifier to reconcile an order and grant access. Full card details and confidential payment codes must not be sent to MindLarp chat or stored in its database.</p>
          <h3 className="text-white font-semibold mt-5">8. Retention and security</h3>
          <p>Information is retained for as long as needed for the stated purposes, account operation, dispute resolution and mandatory legal requirements. The service uses reasonable technical and organisational safeguards, but no method of transmission or storage can guarantee absolute security.</p>
          <h3 className="text-white font-semibold mt-5">9. User rights</h3>
          <p>Depending on applicable law, users may request access, correction, deletion, restriction or portability of their information, or withdraw consent where processing relies on consent. Send requests to mindlarp.inbox@gmail.com. The operator may ask the requester to verify account ownership before acting.</p>
          <h3 className="text-white font-semibold mt-5">10. Changes and contact</h3>
          <p>This policy may be updated when the service or legal requirements change. The current version and publication date will be shown on the website. Privacy requests: mindlarp.inbox@gmail.com.</p>
        </section>
      </article>
      <div className="mt-6 flex gap-4 text-sm">
        <Link href="/legal/offer" className="underline hover:text-white">Public Offer / Публичная оферта</Link>
        <Link href="/pricing" className="underline hover:text-white">Pricing / Тарифы</Link>
      </div>
    </main>
  );
}
