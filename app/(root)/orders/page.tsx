import { auth } from '@clerk/nextjs'; // Import Clerk's auth utility
import Search from '@/components/shared/Search';
import { getOrdersWithBuyerDetails } from '@/lib/actions/order.actions';
import { formatDateTime, formatPrice } from '@/lib/utils';
import { SearchParamProps } from '@/types';
import { IOrderItem } from '@/lib/database/models/order.model';

const Orders = async ({ searchParams }: SearchParamProps) => {
  // Use Clerk's auth utility to check if the user is authenticated
  const { userId } = auth(); // Get the user ID from Clerk's session

  if (!userId) {
    return (
      <section className="wrapper mt-8">
        <p className="text-center text-red-500">You must be logged in to view your orders.</p>
      </section>
    );
  }

  const searchText = (searchParams?.query as string) || '';
  const page = Number(searchParams?.page || 1);

  try {
    // Fetch orders for the authenticated user
    const ordersResult = await getOrdersWithBuyerDetails({ userId, limit: 3, page });

    if (!ordersResult) {
      throw new Error('Failed to fetch orders');
    }

    const { data: orders, totalPages } = ordersResult;

    return (
      <>
        {/* Header Section */}
        <section className="bg-primary-50 bg-dotted-pattern bg-cover bg-center py-5 md:py-10">
          <h3 className="wrapper h3-bold text-center sm:text-left">Your Orders</h3>
        </section>

        {/* Search Bar */}
        <section className="wrapper mt-8">
          <Search placeholder="Search order details..." />
        </section>

        {/* Orders Table */}
        <section className="wrapper overflow-x-auto">
          <table className="w-full border-collapse border-t">
            <thead>
              <tr className="p-medium-14 border-b text-grey-500">
                <th className="min-w-[250px] py-3 text-left">Order ID</th>
                <th className="min-w-[200px] flex-1 py-3 pr-4 text-left">Event Title</th>
                <th className="min-w-[150px] py-3 text-left">Buyer</th>
                <th className="min-w-[100px] py-3 text-left">Created</th>
                <th className="min-w-[100px] py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {orders && orders.length === 0 ? (
                <tr className="border-b">
                  <td colSpan={5} className="py-4 text-center text-gray-500">
                    No orders found.
                  </td>
                </tr>
              ) : (
                <>
                  {orders &&
                    orders.map((row: IOrderItem) => (
                      <tr
                        key={row._id}
                        className="p-regular-14 lg:p-regular-16 border-b"
                        style={{ boxSizing: 'border-box' }}>
                        <td className="min-w-[250px] py-4 text-primary-500">{row._id}</td>
                        <td className="min-w-[200px] flex-1 py-4 pr-4">{row.event.title}</td>
                        <td className="min-w-[150px] py-4">
                          {`${row.buyer.firstName} ${row.buyer.lastName}`}
                        </td>
                        <td className="min-w-[100px] py-4">
                          {formatDateTime(row.createdAt).dateTime}
                        </td>
                        <td className="min-w-[100px] py-4 text-right">
                          {formatPrice(row.totalAmount)}
                        </td>
                      </tr>
                    ))}
                </>
              )}
            </tbody>
          </table>
        </section>

        {/* Pagination */}
        <section className="wrapper mt-8 flex justify-center">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
            <a
              key={pageNumber}
              href={`?page=${pageNumber}`}
              className={`mx-1 rounded px-3 py-1 ${
                pageNumber === page ? 'bg-primary-500 text-white' : 'bg-gray-200'
              }`}>
              {pageNumber}
            </a>
          ))}
        </section>
      </>
    );
  } catch (error) {
    console.error(error);
    return (
      <section className="wrapper mt-8">
        <p className="text-center text-red-500">An error occurred while fetching your orders.</p>
      </section>
    );
  }
};

export default Orders;