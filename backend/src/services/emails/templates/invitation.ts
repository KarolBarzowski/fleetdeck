import { getBaseTemplate } from './baseTemplate';

export const getInvitationEmail = ({
  tenantName,
  invitationLink,
  senderName,
}: {
  tenantName: string;
  invitationLink: string;
  senderName: string;
}) => {
  const content = `
    <h2>Zaproszenie do organizacji ${tenantName}</h2>
    <p>
      <strong>${senderName}</strong> zaprasza Cię do dołączenia do organizacji <strong>${tenantName}</strong>.  
      Kliknij poniższy przycisk, aby zaakceptować zaproszenie:
    </p>
    <a href="${invitationLink}" style="background-color: #007bff; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
      Dołącz do organizacji
    </a>
    <p>Jeśli nie rozpoznajesz tej wiadomości, możesz ją zignorować.</p>
  `;

  return getBaseTemplate(content);
};
