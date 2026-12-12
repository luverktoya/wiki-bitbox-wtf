/** 404 со своей страницей ошибки. На сервере без fatal, чтобы опечатки ботов в адресах не засоряли логи. */
export const notFound = () => createError({ statusCode: 404, statusMessage: 'Not Found', fatal: import.meta.client })
