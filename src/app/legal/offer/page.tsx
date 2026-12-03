import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Public Offer / Публичная оферта',
  description: 'MindLarp public offer in Russian and English.',
};

const prices = [
  ['Free', 'Бесплатный', '$0', '0 ₽'],
  ['Pro', 'Pro', '$19 / month', '1 600 ₽ / месяц'],
  ['Plus', 'Plus', '$79 / month', '6 600 ₽ / месяц'],
  ['Studio', 'Studio', '$199 / month', '16 600 ₽ / месяц'],
];

export default function OfferPage() {
  return (
    <main className="subpage-main">
      <section className="subpage-hero">
        <p className="label mb-2">LEGAL · 22.11.2026</p>
        <h1 className="subpage-title">Public Offer <em>/ Публичная оферта</em></h1>
        <p className="lede">Publication date / Дата публикации: 22 November 2026 / 22 ноября 2026</p>
      </section>

      <div className="glass-panel p-5 sm:p-7 mb-8 text-sm leading-relaxed text-[#e2e2e2]">
        <strong className="text-white">Publication note / Примечание к публикации.</strong>{' '}
        This is a working draft. Before accepting payments, the service operator must add its full legal name,
        country of registration and contact address, and have the document reviewed for the applicable jurisdiction.
        / Это рабочая редакция. До приёма платежей оператору необходимо указать полное юридическое наименование,
        страну регистрации и адрес для связи, а также проверить документ с учётом применимого законодательства.
      </div>

      <article className="glass-panel p-6 sm:p-9 space-y-8 text-sm leading-7 text-[#d8d8d8]">
        <section>
          <h2 className="text-xl text-white mb-3">РУССКАЯ ВЕРСИЯ</h2>
          <p><strong>Публичная оферта MindLarp</strong></p>
          <p>Дата публикации: 22.11.2026.</p>
          <p>Оператор сервиса: MindLarp. Полное юридическое наименование оператора, страна регистрации и почтовый адрес: [указать до начала приёма платежей]. Контакт: mindlarp.inbox@gmail.com.</p>
          <h3 className="text-white font-semibold mt-5">1. Общие положения</h3>
          <p>Настоящий документ описывает условия доступа к цифровому сервису MindLarp, включая MindLarp Chat, модели и API. Создание аккаунта, оформление заказа или использование платной функции означает согласие пользователя с условиями в той мере, в какой такое согласие допускается применимым законодательством. Если пользователь не согласен, он должен прекратить использование соответствующей платной функции.</p>
          <h3 className="text-white font-semibold mt-5">2. Услуги</h3>
          <p>MindLarp предоставляет программные инструменты для общения с ИИ, работы с проектами и использования API. Набор функций, лимиты, доступные модели и ограничения зависят от выбранного плана и отображаются в интерфейсе до оформления заказа. Сервис развивается, поэтому отдельные функции могут изменяться, приостанавливаться или становиться недоступными.</p>
          <h3 className="text-white font-semibold mt-5">3. Тарифы и стоимость</h3>
          <p>Опубликованные месячные цены:</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead><tr className="border-b border-white/15 text-white"><th className="py-2 pr-3">План</th><th className="py-2 pr-3">Цена в USD</th><th className="py-2">Цена в RUB</th></tr></thead>
              <tbody>{prices.map((p) => <tr key={p[0]} className="border-b border-white/10"><td className="py-2 pr-3">{p[1]}</td><td className="py-2 pr-3">{p[2]}</td><td className="py-2">{p[3]}</td></tr>)}</tbody>
            </table>
          </div>
          <p>Free предоставляется без абонентской платы. Платные планы Pro, Plus и Studio указаны с месячным периодом. Сумма и валюта, фактически подлежащие оплате, должны быть явно показаны на странице оформления заказа до подтверждения платежа. Если применимые налоги или комиссии взимаются дополнительно, они должны быть показаны до оплаты.</p>
          <h3 className="text-white font-semibold mt-5">4. Оформление заказа и предоставление доступа</h3>
          <p>Заказ считается оплаченным только после подтверждения платежа платёжным провайдером и проверки уведомления сервером MindLarp. После подтверждения пользователю предоставляется доступ к оплаченному плану на указанный период. Создание платёжной ссылки само по себе не подтверждает оплату и не активирует подписку.</p>
          <p>Если на странице оплаты прямо не указано автоматическое продление, пользователь самостоятельно оформляет следующий период. Условия продления, отмены и дата окончания доступа должны отображаться до оплаты.</p>
          <h3 className="text-white font-semibold mt-5">5. Отмена и возвраты</h3>
          <p>Пользователь может обратиться в поддержку по вопросам отмены, ошибочного списания, недоступности оплаченной функции или возврата. Обращения рассматриваются с учётом обстоятельств платежа и обязательных требований применимого законодательства. Ничто в этой оферте не ограничивает права потребителя, которые не могут быть ограничены договором.</p>
          <h3 className="text-white font-semibold mt-5">6. Правила использования</h3>
          <p>Пользователь обязуется соблюдать законодательство, уважать права третьих лиц, не пытаться нарушить безопасность сервиса, не использовать API для спама, мошенничества или распространения вредоносного кода и не обходить установленные лимиты или меры защиты.</p>
          <h3 className="text-white font-semibold mt-5">7. Интеллектуальная собственность</h3>
          <p>Права на программное обеспечение, интерфейс, товарные знаки и материалы MindLarp сохраняются за их правообладателями. Пользователь сохраняет права на предоставленные им входные материалы. Использование и права на результаты генерации зависят от применимого законодательства, прав третьих лиц и условий используемых моделей и сервисов.</p>
          <h3 className="text-white font-semibold mt-5">8. Доступность и ответственность</h3>
          <p>MindLarp стремится поддерживать доступность сервиса, но не гарантирует непрерывную работу, отсутствие ошибок или пригодность результата ИИ для конкретной цели. Пользователь самостоятельно проверяет результаты ИИ перед использованием. Ответственность сторон определяется применимым законодательством; ничто в документе не исключает ответственность, которую закон запрещает исключать.</p>
          <h3 className="text-white font-semibold mt-5">9. Платёжные провайдеры</h3>
          <p>Для обработки платежей могут использоваться сторонние платёжные провайдеры. Их собственные условия и политика конфиденциальности применяются к обработке платёжных операций. MindLarp не должен запрашивать у пользователя пароль от банка, одноразовые коды или полные реквизиты карты через чат или поддержку.</p>
          <h3 className="text-white font-semibold mt-5">10. Изменения и связь</h3>
          <p>Актуальная редакция публикуется на сайте MindLarp. Существенные изменения условий применяются с учётом требований закона и, когда необходимо, предварительного уведомления пользователя. Вопросы по оферте: mindlarp.inbox@gmail.com.</p>
        </section>

        <div className="hairline-divider" />

        <section>
          <h2 className="text-xl text-white mb-3">ENGLISH VERSION</h2>
          <p><strong>MindLarp Public Offer</strong></p>
          <p>Publication date: 22 November 2026.</p>
          <p>Service operator: MindLarp. Full legal name, country of registration and postal address: [to be completed before payments are accepted]. Contact: mindlarp.inbox@gmail.com.</p>
          <h3 className="text-white font-semibold mt-5">1. General</h3>
          <p>This document describes the terms for accessing MindLarp digital services, including MindLarp Chat, models and APIs. Creating an account, placing an order or using a paid feature constitutes acceptance only to the extent permitted by applicable law. If a user does not agree, they must stop using the relevant paid feature.</p>
          <h3 className="text-white font-semibold mt-5">2. Services</h3>
          <p>MindLarp provides software tools for AI conversations, project workflows and API access. Features, limits, available models and restrictions depend on the selected plan and are displayed before an order is placed. The service evolves, and individual features may change, be suspended or become unavailable.</p>
          <h3 className="text-white font-semibold mt-5">3. Plans and prices</h3>
          <p>Published monthly reference prices:</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead><tr className="border-b border-white/15 text-white"><th className="py-2 pr-3">Plan</th><th className="py-2 pr-3">USD price</th><th className="py-2">RUB price</th></tr></thead>
              <tbody>{prices.map((p) => <tr key={p[0]} className="border-b border-white/10"><td className="py-2 pr-3">{p[0]}</td><td className="py-2 pr-3">{p[2]}</td><td className="py-2">{p[3]}</td></tr>)}</tbody>
            </table>
          </div>
          <p>Free has no subscription fee. Pro, Plus and Studio are listed for monthly periods. The actual amount and currency payable must be clearly displayed at checkout before the user confirms a payment. Any additional applicable taxes or fees must also be disclosed before payment.</p>
          <h3 className="text-white font-semibold mt-5">4. Orders and access</h3>
          <p>An order is treated as paid only after the payment provider confirms the transaction and the MindLarp server verifies the notification. Access to the purchased plan is then granted for the stated period. Creating a payment link alone does not confirm payment or activate a subscription.</p>
          <p>Unless automatic renewal is expressly disclosed at checkout, the user must place a new order for the next period. Renewal, cancellation and access-expiry terms must be shown before payment.</p>
          <h3 className="text-white font-semibold mt-5">5. Cancellation and refunds</h3>
          <p>Users may contact support about cancellation, mistaken charges, unavailable paid features or refunds. Requests are reviewed based on the payment circumstances and mandatory applicable law. Nothing in this offer limits consumer rights that cannot legally be waived.</p>
          <h3 className="text-white font-semibold mt-5">6. Acceptable use</h3>
          <p>Users must comply with applicable law, respect third-party rights, avoid attempts to compromise service security, and must not use the API for spam, fraud or malware distribution or bypass usage limits and security controls.</p>
          <h3 className="text-white font-semibold mt-5">7. Intellectual property</h3>
          <p>Rights in MindLarp software, interface, trademarks and materials remain with their respective owners. Users retain rights in materials they submit. Rights and permitted use of generated outputs depend on applicable law, third-party rights and the terms of the models and services involved.</p>
          <h3 className="text-white font-semibold mt-5">8. Availability and liability</h3>
          <p>MindLarp aims to keep the service available but does not guarantee uninterrupted operation, error-free results or suitability of AI output for a particular purpose. Users must review AI output before relying on it. Liability is governed by applicable law; nothing here excludes liability that cannot legally be excluded.</p>
          <h3 className="text-white font-semibold mt-5">9. Payment providers</h3>
          <p>Third-party payment providers may be used to process transactions. Their own terms and privacy notices govern their processing of payment operations. MindLarp support must never ask users to disclose bank passwords, one-time codes or full card details through chat or support messages.</p>
          <h3 className="text-white font-semibold mt-5">10. Changes and contact</h3>
          <p>The current version is published on the MindLarp website. Material changes are handled in accordance with applicable law and, where required, users are notified in advance. Questions: mindlarp.inbox@gmail.com.</p>
        </section>
      </article>
      <div className="mt-6 flex gap-4 text-sm">
        <Link href="/legal/privacy" className="underline hover:text-white">Privacy Policy / Политика конфиденциальности</Link>
        <Link href="/pricing" className="underline hover:text-white">Pricing / Тарифы</Link>
      </div>
    </main>
  );
}
