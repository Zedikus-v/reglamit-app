import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'settings',
  label: 'Настройки сайта',
  access: {
    read: () => true,
  },
  fields: [
    { name: 'phone', type: 'text', required: true, defaultValue: '8 912 446 76 58' },
    { name: 'phoneTel', type: 'text', required: true, defaultValue: '+79124467658' },
    { name: 'email', type: 'email', required: true, defaultValue: 'volhin777@yandex.ru' },
    { name: 'policyEmail', type: 'email', required: true, defaultValue: 'leadagency@internet.ru' },
    { name: 'telegram', type: 'text', required: true, defaultValue: 'https://telegram.me/volhinalex' },
  ],
}
