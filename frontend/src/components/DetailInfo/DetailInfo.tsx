interface IDetailInfoProps {
  label: string;
  value: string | number | null | undefined | React.ReactNode;
}

const DetailInfo: React.FC<IDetailInfoProps> = ({ label, value }) => {
  return (
    <div className="flex align-center w-full">
      <p className="text-muted-foreground w-50 text-sm">{label}</p>
      <p className="text-sm w-50">{value}</p>
    </div>
  );
};

export default DetailInfo;
