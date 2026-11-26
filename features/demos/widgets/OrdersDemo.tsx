// features/demos/widgets/OrdersDemo.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useSite } from '../../../components/site';
export function OrdersDemo() {
  const { t } = useSite(); const init = [0, 0, 1]; const [orders, setOrders] = useState(init); const [role, setRole] = useState(0); const roles = [t('الإدارة', 'Admin'), t('المتجر', 'Store'), t('المندوب', 'Courier'), t('العميل', 'Customer')]; const states = [t('جديد', 'New'), t('قيد التجهيز', 'Preparing'), t('مع المندوب', 'With courier'), t('تم التسليم', 'Delivered')]; return <div className="demo-panel">
    <div className="demo-panel-top">
      <span>ORDERS / DEMO</span>
      <button className="icon-button" onClick={() => setOrders(init)} aria-label={t('إعادة البداية', 'Reset')}>
        <RotateCcw size={16} />
      </button>
    </div>
    <div className="pills">
      {roles.map((r, i) => <button key={r} aria-pressed={role === i} onClick={() => setRole(i)} className={role === i ? 'active' : ''}>
        {r}
      </button>)}
    </div>
    <div className="orders-list">
      {orders.map((o, i) => <div key={i}>
        <span className="order-id" dir="ltr">#DEMO-00{i + 1}</span>
        <span className={'status-tag s' + o}>
          {states[o]}
        </span>
        {role === 3 ? <small>
          {t('تتبّع حالة طلبك', 'Track your order status')}
        </small> : <button className="small-btn" disabled={o === 3 || (role === 1 && o >= 2) || (role === 2 && o !== 2)} onClick={() => setOrders(all => all.map((x, n) => i === n ? Math.min(3, x + 1) : x))}>
          {o === 3 ? t('مكتمل', 'Completed') : t('المرحلة التالية', 'Next stage')}
        </button>}
      </div>)}
    </div>
    <p className="demo-notice">
      {t('الأدوار تعرض الطلبات نفسها. غيّر الحالة ثم انتقل لواجهة العميل.', 'Roles share the same demo orders. Change a status, then switch to customer view.')}
    </p>
  </div>;
}
