'use client';
// كل تجربة في حزمة مستقلة، وتُحمّل عند الاقتراب من قسمها.
import dynamic from 'next/dynamic';
import { useNearViewport } from '../../shared/hooks/useNearViewport';
import { useSite } from '../../shared/site/Site';
function DemoLoading() {
  const { t } = useSite();
  return <div className="demo-loading" role="status">
    {t('جارٍ تجهيز التجربة…', 'Preparing the demo…')}
  </div>;
}
export const AutomationDemo = dynamic(() => import('./widgets/AutomationDemo').then(module => module.AutomationDemo), { loading: DemoLoading });
export const StoreDemo = dynamic(() => import('./widgets/StoreDemo').then(module => module.StoreDemo), { loading: DemoLoading });
export const InventoryDemo = dynamic(() => import('./widgets/InventoryDemo').then(module => module.InventoryDemo), { loading: DemoLoading });
export const BookingDemo = dynamic(() => import('./widgets/BookingDemo').then(module => module.BookingDemo), { loading: DemoLoading });
export const FinanceDemo = dynamic(() => import('./widgets/FinanceDemo').then(module => module.FinanceDemo), { loading: DemoLoading });
export const OrdersDemo = dynamic(() => import('./widgets/OrdersDemo').then(module => module.OrdersDemo), { loading: DemoLoading });
export const ContentDemo = dynamic(() => import('./widgets/ContentDemo').then(module => module.ContentDemo), { loading: DemoLoading });
export const WebsiteDemo = dynamic(() => import('./widgets/WebsiteDemo').then(module => module.WebsiteDemo), { loading: DemoLoading });
export const SupportDemo = dynamic(() => import('./widgets/SupportDemo').then(module => module.SupportDemo), { loading: DemoLoading });
export function DemoWidget({ type }: {
  type: string;
}) {
  const { ref, ready } = useNearViewport();
  const widgets: Record<string, typeof StoreDemo> = { store: StoreDemo, inventory: InventoryDemo, booking: BookingDemo, finance: FinanceDemo, orders: OrdersDemo, content: ContentDemo, website: WebsiteDemo, support: SupportDemo, automation: AutomationDemo };
  const Widget = widgets[type] || AutomationDemo;
  return <div ref={ref}>
    {ready ? <Widget /> : <DemoLoading />}
  </div>;
}
