import { Linking, Platform } from 'react-native';

export const formatWhatsAppUrl = (phoneNumber: string, message: string): string => {
  const digits = phoneNumber.replace(/[^\d]/g, '');
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encoded}`;
};

export const formatMailtoUrl = (
  email: string,
  subject: string,
  body: string
): string => {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

export const openExternalUrl = async (url: string): Promise<void> => {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
  }
};

export const buildOrderMessage = (params: {
  orderId: string;
  customerName: string;
  customerPhone: string;
  fulfillment: 'delivery' | 'pickup';
  address: string;
  items: { name: string; quantity: number; price: number; notes?: string }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  currency: string;
}): string => {
  const lines = [
    `Hello Coonty! I'd like to place an order (#${params.orderId}):`,
    '',
    `Customer: ${params.customerName}`,
    params.customerPhone ? `Phone: ${params.customerPhone}` : '',
    `Fulfillment: ${params.fulfillment === 'delivery' ? 'Delivery' : 'Kitchen Pickup'}`,
    `Location: ${params.address}`,
    '',
    'Order Items:',
    ...params.items.map(
      (i) =>
        `• ${i.quantity}x ${i.name} (${params.currency}${(i.price * i.quantity).toFixed(2)})${
          i.notes ? ` — Note: ${i.notes}` : ''
        }`
    ),
    '',
    `Subtotal: ${params.currency}${params.subtotal.toFixed(2)}`,
    `Delivery: ${params.deliveryFee === 0 ? 'Free' : `${params.currency}${params.deliveryFee.toFixed(2)}`}`,
    `Total: ${params.currency}${params.total.toFixed(2)}`,
  ].filter((l) => l !== '');

  return lines.join('\n');
};

export const buildInquiryMessage = (params: {
  inquiryId: string;
  serviceType: string;
  guestCount: number;
  eventDate: string;
  customerName: string;
  contact: string;
  dietaryNeeds: string[];
  estimatedRange: string;
  notes?: string;
}): string => {
  const lines = [
    `Hello Coonty! I'd like to request a quote (#${params.inquiryId}):`,
    '',
    `Service: ${params.serviceType}`,
    `Guests: ${params.guestCount}`,
    `Event Date: ${params.eventDate}`,
    `Estimated Range: ${params.estimatedRange}`,
    params.dietaryNeeds.length > 0
      ? `Dietary Needs: ${params.dietaryNeeds.join(', ')}`
      : '',
    `Name: ${params.customerName}`,
    `Contact: ${params.contact}`,
    params.notes ? `Notes: ${params.notes}` : '',
  ].filter((l) => l !== '');

  return lines.join('\n');
};
