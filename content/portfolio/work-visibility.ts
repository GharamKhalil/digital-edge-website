// نطاق ظهور الخدمات في صفحة الأعمال وقائمتها.
export const isVisibleInWork = (serviceId: string) => serviceId !== 'social-media' && serviceId !== 'store-operations';
