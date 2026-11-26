// features/demos/widgets/StoreDemo.tsx — واجهة مستقلة؛ المحتوى داخل هذا الملف والتنسيق بجانبه.
'use client';
import { CheckCircle2, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { useSite } from '../../../components/site';
export function StoreDemo() {
  const { t } = useSite(); const [quantity, setQuantity] = useState(0); const [choice, setChoice] = useState('navy'); const [done, setDone] = useState(false); const reset = () => { setQuantity(0); setDone(false); }; return <div className="demo-panel store-demo">
    <div className="demo-panel-top">
      <span>EDGE / CONCEPT STORE</span>
      <span>
        <ShoppingBag size={17} />
        {quantity}
      </span>
    </div>
    {done ? <div className="demo-success">
      <CheckCircle2 size={48} />
      <h3>
        {t('تم الطلب التجريبي', 'Demo order completed')}
      </h3>
      <p>
        {t('لم تُنفّذ أي عملية شراء أو دفع.', 'No purchase or payment was made.')}
      </p>
      <button className="btn" onClick={reset}>
        {t('جرّب من جديد', 'Try again')}
      </button>
    </div> : <div className="store-grid">
      <div className={'product-object ' + choice}>
        <ShoppingBag size={110} strokeWidth={.9} />
        <span>EDGE / 01</span>
      </div>
      <div>
        <small>
          {t('منتج تجريبي', 'DEMO PRODUCT')}
        </small>
        <h3>
          {t('حقيبة العمل اليومية', 'Everyday work bag')}
        </h3>
        <p>
          {t('تجربة لاختيار المنتج وإدارة السلة.', 'Explore product selection and a working cart.')}
        </p>
        <strong className="price">120 <small>
          {t('ر.س', 'SAR')}
        </small></strong>
        <div className="color-choices">
          <button aria-label={t('كحلي', 'Navy')} aria-pressed={choice === 'navy'} className="navy" onClick={() => setChoice('navy')} />
          <button aria-label={t('برتقالي', 'Orange')} aria-pressed={choice === 'orange'} className="orange" onClick={() => setChoice('orange')} />
        </div>
        <button className="btn" onClick={() => setQuantity(q => q + 1)}>
          <Plus size={16} />
          {t('أضف للسلة', 'Add to cart')}
        </button>
      </div>
    </div>}
    {!done && quantity > 0 && <div className="cart-summary">
      <span>
        {t('الكمية', 'Quantity')}
      </span>
      <div className="quantity">
        <button aria-label={t('تقليل الكمية', 'Decrease quantity')} onClick={() => setQuantity(q => Math.max(0, q - 1))}>
          <Minus size={14} />
        </button>
        {quantity}
        <button aria-label={t('زيادة الكمية', 'Increase quantity')} onClick={() => setQuantity(q => q + 1)}>
          <Plus size={14} />
        </button>
      </div>
      <strong>
        {quantity * 120}
        {t('ر.س', 'SAR')}
      </strong>
      <button className="btn" onClick={() => setDone(true)}>
        {t('إتمام طلب تجريبي', 'Complete demo order')}
      </button>
    </div>}
  </div>;
}
