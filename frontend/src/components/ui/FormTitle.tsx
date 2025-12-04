const FormTitle = ({ title, subtitle }: { title: string; subtitle?: string }) => {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-medium">{title}</h2>
      {subtitle && <p className="text-muted-foreground text-sm">{subtitle}</p>}
    </div>
  );
};

export default FormTitle;
