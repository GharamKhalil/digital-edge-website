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
        {t('demos.storeDemo.demoOrderCompleted')}
      </h3>
      <p>
        {t('demos.storeDemo.purchasePaymentWasMade')}
      </p>
      <button className="btn" onClick={reset}>
        {t('demos.storeDemo.tryAgain')}
      </button>
    </div> : <div className="store-grid">
      <div className={'product-object ' + choice}>
        <ShoppingBag size={110} strokeWidth={.9} />
        <span>EDGE / 01</span>
      </div>
      <div>
        <small>
          {t('demos.storeDemo.demoProduct')}
        </small>
        <h3>
          {t('demos.storeDemo.everydayWorkBag')}
        </h3>
        <p>
          {t('demos.storeDemo.exploreProductSelectionWorking')}
        </p>
        <strong className="price">120 <small>
          {t('demos.storeDemo.sar')}
        </small></strong>
        <div className="color-choices">
          <button aria-label={t('demos.storeDemo.navy')} aria-pressed={choice === 'navy'} className="navy" onClick={() => setChoice('navy')} />
          <button aria-label={t('demos.storeDemo.orange')} aria-pressed={choice === 'orange'} className="orange" onClick={() => setChoice('orange')} />
        </div>
        <button className="btn" onClick={() => setQuantity(q => q + 1)}>
          <Plus size={16} />
          {t('demos.storeDemo.addCart')}
        </button>
      </div>
    </div>}
    {!done && quantity > 0 && <div className="cart-summary">
      <span>
        {t('demos.storeDemo.quantity')}
      </span>
      <div className="quantity">
        <button aria-label={t('demos.storeDemo.decreaseQuantity')} onClick={() => setQuantity(q => Math.max(0, q - 1))}>
          <Minus size={14} />
        </button>
        {quantity}
        <button aria-label={t('demos.storeDemo.increaseQuantity')} onClick={() => setQuantity(q => q + 1)}>
          <Plus size={14} />
        </button>
      </div>
      <strong>
        {quantity * 120}
        {t('demos.storeDemo.sar')}
      </strong>
      <button className="btn" onClick={() => setDone(true)}>
        {t('demos.storeDemo.completeDemoOrder')}
      </button>
    </div>}
  </div>;
}
