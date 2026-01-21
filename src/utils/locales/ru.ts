import {BasicError} from 'utils/errors';

export default {
  auth: {
    button: 'Войти',
    error: 'Неправильный логин или пароль',
    login: 'Логин',
    password: 'Пароль',
  },
  basicErrors: {
    [BasicError.APP_ERROR]: 'Ошибка мобильного приложения.',
    [BasicError.UNEXPECTED_ERROR]:
      'Произошла непредвиденная ошибка. Попробуйте еще раз.',
    [BasicError.VALIDATION_ERROR]: 'Ошибка валидации данных с сервера.',
    [`${BasicError.SERVER_ERROR}_title`]: 'Произошла серверная ошибка',
    [BasicError.SERVER_ERROR]:
      'Произошла серверная ошибка {{error}} в запросе {{request}}',
    [BasicError.NETWORK_ERROR]:
      'Отсутствует подключение к интернету. Проверьте подключение и попробуйте еще раз.',
    [BasicError.ABORT_ERROR]: 'Запрос отменен',
  },
  screen_title: {
    ApiDemo: 'Демо API',
    Auth: 'Авторизация',
    Main: 'Главный экран',
  },
};
