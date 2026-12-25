import ApiForm from '@/components/ApiForm';
export default function Book() {
  return (
    <>
      <h1 className="my-6">Book a visit</h1>
      <ApiForm url="/api/appointments" button="Request appointment" extra={{ bookingType: 'In-Store Visit' }}
        fields={[['customerName', 'Name'], ['customerEmail', 'Email', 'email'], ['customerPhone', 'Phone', 'tel'], ['preferredDate', 'Date', 'date'], ['preferredTime', 'Time', 'time']]} />
    </>
  );
}
