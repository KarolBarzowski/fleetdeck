export const getBaseTemplate = (content: string) => `
  <div style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px;">
    <div style="max-width: 600px; background-color: #ffffff; padding: 30px; border-radius: 10px; margin: auto; box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.1);">
      ${content}
      <p style="font-size: 12px; color: #999999; text-align: center; margin-top: 20px;">
        Wysłano automatycznie. Proszę nie odpowiadać na ten email.
      </p>
    </div>
  </div>
`;
