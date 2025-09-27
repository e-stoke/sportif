import { createClient } from '../../../supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, Clock, User, CreditCard, History, Trophy } from 'lucide-react'

export default async function ClientDashboard() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return redirect('/sign-in')
  }

  // Get member data for the logged-in user
  const { data: member } = await supabase
    .from('members')
    .select('*')
    .eq('user_id', user.id)
    .single()

  // Get member's attendance history
  const { data: attendanceHistory } = await supabase
    .from('attendance_log')
    .select('*')
    .eq('member_id', member?.id)
    .order('created_at', { ascending: false })
    .limit(10)

  // Get member's court bookings
  const { data: bookings } = await supabase
    .from('court_bookings')
    .select('*')
    .eq('member_id', member?.id)
    .order('created_at', { ascending: false })
    .limit(10)

  // Calculate stats
  const totalVisits = attendanceHistory?.length || 0
  const thisMonthVisits = attendanceHistory?.filter(visit => 
    new Date(visit.created_at).getMonth() === new Date().getMonth()
  ).length || 0
  const upcomingBookings = bookings?.filter(booking => 
    new Date(booking.booking_date) >= new Date() && booking.status === 'Booked'
  ).length || 0

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800'
      case 'Expired': return 'bg-red-100 text-red-800'
      case 'Guest': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getBookingStatusColor = (status: string) => {
    switch (status) {
      case 'Booked': return 'bg-blue-100 text-blue-800'
      case 'Completed': return 'bg-green-100 text-green-800'
      case 'Cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (!member) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl font-bold mb-4">Member Profile Not Found</h2>
              <p className="text-gray-600 mb-4">
                Your account is not linked to a CSK membership. Please contact reception to link your account.
              </p>
              <Button>Contact Reception</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome, {member.name}
          </h1>
          <p className="text-gray-600">
            Your CSK member dashboard
          </p>
        </div>

        {/* Member Info Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="mr-2 h-5 w-5" />
              Membership Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-600">Membership Type</p>
                <p className="text-lg font-semibold">{member.membership_type}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <Badge className={getStatusColor(member.status)}>
                  {member.status}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-gray-600">Expires</p>
                <p className="text-lg font-semibold">
                  {new Date(member.membership_expiry_date).toLocaleDateString()}
                </p>
              </div>
              {member.company_name && (
                <div>
                  <p className="text-sm text-gray-600">Company</p>
                  <p className="text-lg font-semibold">{member.company_name}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-gray-600">Member Since</p>
                <p className="text-lg font-semibold">
                  {new Date(member.membership_start_date).toLocaleDateString()}
                </p>
              </div>
              {member.card_id && (
                <div>
                  <p className="text-sm text-gray-600">Card ID</p>
                  <p className="text-lg font-semibold">{member.card_id}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Visits</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalVisits}</div>
              <p className="text-xs text-muted-foreground">
                All time visits
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{thisMonthVisits}</div>
              <p className="text-xs text-muted-foreground">
                Visits this month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Upcoming Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{upcomingBookings}</div>
              <p className="text-xs text-muted-foreground">
                Active bookings
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity and Bookings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Visits */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <History className="mr-2 h-5 w-5" />
                Recent Visits
              </CardTitle>
              <CardDescription>Your latest check-ins</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {attendanceHistory && attendanceHistory.length > 0 ? (
                  attendanceHistory.slice(0, 5).map((visit: any) => (
                    <div key={visit.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium">
                          {new Date(visit.attendance_date).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-600">
                          Via {visit.sign_in_method}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">
                          {new Date(visit.created_at).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">No visits recorded</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Court Bookings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="mr-2 h-5 w-5" />
                Court Bookings
              </CardTitle>
              <CardDescription>Your court reservations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {bookings && bookings.length > 0 ? (
                  bookings.slice(0, 5).map((booking: any) => (
                    <div key={booking.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium">{booking.court_type}</p>
                        <p className="text-xs text-gray-600">
                          {new Date(booking.booking_date).toLocaleDateString()} • {booking.start_time} - {booking.end_time}
                        </p>
                      </div>
                      <Badge className={getBookingStatusColor(booking.status)}>
                        {booking.status}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">No bookings found</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>What would you like to do?</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button className="justify-start" size="lg">
                <Calendar className="mr-2 h-4 w-4" />
                Book a Court
              </Button>
              <Button variant="outline" className="justify-start" size="lg">
                <History className="mr-2 h-4 w-4" />
                View Full History
              </Button>
              <Button variant="outline" className="justify-start" size="lg">
                <User className="mr-2 h-4 w-4" />
                Update Profile
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}