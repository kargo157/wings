import { http, HttpResponse } from 'msw';
import { shops, users, vehicles, poultryFarms, shopOrders, poultryOrders } from './data';

export const handlers = [
  // Shops
  http.get('*/api/shops', () => {
    return HttpResponse.json({ data: shops });
  }),

  http.post('*/api/shops', async ({ request }) => {
    const body = (await request.json()) as any;
    const newShop = { id: shops.length + 1, code: body.code || `SHP-${Date.now()}`, ...body };
    shops.push(newShop);
    return HttpResponse.json(newShop, { status: 201 });
  }),

  http.get('*/api/shops/:id', ({ params }) => {
    const { id } = params;
    const found = shops.find((s) => String(s.id) === String(id) || s.code === id);
    if (!found) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    return HttpResponse.json(found);
  }),

  http.put('*/api/shops/:id', async ({ request, params }) => {
    const { id } = params;
    const body = (await request.json()) as any;
    const idx = shops.findIndex((s) => String(s.id) === String(id));
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const updated = { ...shops[idx], ...body };
    shops[idx] = updated;
    return HttpResponse.json(updated);
  }),

  http.delete('*/api/shops/:id', ({ params }) => {
    const { id } = params;
    const idx = shops.findIndex((s) => String(s.id) === String(id));
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const [deleted] = shops.splice(idx, 1);
    return HttpResponse.json(deleted);
  }),

  // Users
  http.get('*/api/users', () => {
    return HttpResponse.json({ data: users });
  }),

  http.post('*/api/users', async ({ request }) => {
    const body = (await request.json()) as any;
    const newUser = { id: users.length + 1, ...body };
    users.push(newUser);
    return HttpResponse.json(newUser, { status: 201 });
  }),

  http.get('*/api/users/:id', ({ params }) => {
    const { id } = params;
    const found = users.find((u) => String(u.id) === String(id));
    if (!found) return HttpResponse.json({ message: 'User not found' }, { status: 404 });
    return HttpResponse.json({ data: found });
  }),

  http.put('*/api/users/:id', async ({ request, params }) => {
    const { id } = params;
    const body = (await request.json()) as any;
    const idx = users.findIndex((u) => String(u.id) === String(id));
    if (idx === -1) return HttpResponse.json({ message: 'User not found' }, { status: 404 });
    const updated = { ...users[idx], ...body };
    users[idx] = updated;
    return HttpResponse.json(updated);
  }),

  http.delete('*/api/users/:id', ({ params }) => {
    const { id } = params;
    const idx = users.findIndex((u) => String(u.id) === String(id));
    if (idx === -1) return HttpResponse.json({ message: 'User not found' }, { status: 404 });
    const [deleted] = users.splice(idx, 1);
    return HttpResponse.json(deleted);
  }),

  // Vehicles
  http.get('*/api/vehicles', () => {
    return HttpResponse.json({ data: vehicles });
  }),

  http.post('*/api/vehicles', async ({ request }) => {
    const body = (await request.json()) as any;
    const newVehicle = { id: vehicles.length + 1, ...body };
    vehicles.push(newVehicle);
    return HttpResponse.json(newVehicle, { status: 201 });
  }),

  http.get('*/api/vehicles/:id', ({ params }) => {
    const { id } = params;
    const found = vehicles.find((v) => String(v.id) === String(id));
    if (!found) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    return HttpResponse.json(found);
  }),

  http.put('*/api/vehicles/:id', async ({ request, params }) => {
    const { id } = params;
    const body = (await request.json()) as any;
    const idx = vehicles.findIndex((v) => String(v.id) === String(id));
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const updated = { ...vehicles[idx], ...body };
    vehicles[idx] = updated;
    return HttpResponse.json(updated);
  }),

  http.delete('*/api/vehicles/:id', ({ params }) => {
    const { id } = params;
    const idx = vehicles.findIndex((v) => String(v.id) === String(id));
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const [deleted] = vehicles.splice(idx, 1);
    return HttpResponse.json(deleted);
  }),

  // Poultry Farms
  http.get('*/api/poultry-farms', () => {
    return HttpResponse.json({ data: poultryFarms });
  }),
  // Poultry Orders
  http.get('*/api/poultry-orders', () => {
    return HttpResponse.json({ data: poultryOrders });
  }),

  // Shop Orders
  http.get('*/api/orders', () => {
    return HttpResponse.json({ data: shopOrders });
  }),

  http.post('*/api/orders', async ({ request }) => {
    const body = (await request.json()) as any;
    const newOrder = { orderID: Date.now(), orderCode: `ORD-${Date.now()}`, ...body };
    shopOrders.push(newOrder);
    return HttpResponse.json(newOrder, { status: 201 });
  }),

  http.delete('*/api/orders/:id', ({ params }) => {
    const { id } = params;
    const idx = shopOrders.findIndex((o) => String(o.orderID) === String(id));
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    const [deleted] = shopOrders.splice(idx, 1);
    return HttpResponse.json(deleted);
  }),
];
