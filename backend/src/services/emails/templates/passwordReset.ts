import { getBaseTemplate } from './baseTemplate';

export const getPasswordResetEmail = ({ resetLink }: { resetLink: string }) => {
  const content = `
    <h2>Resetowanie hasła</h2>
    <p>
      Otrzymałeś tę wiadomość, ponieważ otrzymaliśmy prośbę o zresetowanie hasła do Twojego konta.
      Jeśli nie wysyłałeś tej prośby, możesz zignorować tę wiadomość.
    </p>
    <p>
      Aby zresetować hasło, kliknij poniższy przycisk:
    </p>
    <a href="${resetLink}" style="background-color: #007bff; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
      Zresetuj hasło
    </a>
    <p>Jeśli nie rozpoznajesz tej wiadomości, możesz ją zignorować.</p>
  `;

  return getBaseTemplate(content);
};
