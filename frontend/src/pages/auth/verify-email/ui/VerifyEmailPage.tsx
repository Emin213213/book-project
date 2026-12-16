import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '@/shared/ui/Icon.tsx';
import Loader from '@/shared/ui/Loader.tsx';
import styles from './VerifyEmailPage.module.css';
import { API_CLIENT } from '@/shared/api/apiClient';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';

  // Токен одноразовый: useQuery склеивает двойной запуск StrictMode в один запрос,
  // а повторы и рефетчи отключены, чтобы не отправить уже использованный токен.
  const { isSuccess, isLoading, error } = useQuery({
    queryKey: ['verify-email', token],
    queryFn: async () => {
      await API_CLIENT.post('/auth/verification-email-token', { token });
      return true;
    },
    enabled: token !== '',
    retry: false,
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const getStatusText = (): string => {
    if (token === '') {
      return 'В ссылке нет токена подтверждения';
    }
    if (error) {
      return error.message;
    }
    return isSuccess ? 'Ваш аккаунт активирован' : 'Проверяем вашу ссылку...';
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.iconWrap}>
            <Icon name="mark_email_read" />
          </div>
          <h1 className={styles.title}>Активация аккаунта</h1>
          <p className={styles.subtitle}>
            {getStatusText()}
          </p>
        </div>

        {isSuccess && (
          <>
            <div className={styles.success}>
              <div className={styles.successIcon}>
                <Icon name="check_circle" />
              </div>
              <p className={styles.successText}>
                Поздравляем! Ваш аккаунт успешно активирован. Теперь вы можете
                войти и пользоваться всеми возможностями.
              </p>
            </div>
            <p className={styles.footer}>
              <Link to="/login" className={styles.footerLink}>Войти</Link>
            </p>
          </>
        )}

        {isLoading && (
          <div className={styles.loading}>
            <Loader />
          </div>
        )}
      </div>
    </div>
  );
}
