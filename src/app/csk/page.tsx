import { createClient } from '@/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Users, Calendar, Clock, Shield, TrendingUp, AlertTriangle } from 'lucide-react'

export default async function CSKDashboard() {
  const supabase = createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return redirect('/sign-in')
  }

  // Get dashboard statistics with proper count handling
  const [
    { count: totalMembersCount },
    { count: activeMembersCount },
    { count: todayAttendanceCount },
    { count: todayBookingsCount },
    { data: expiringMembers },
    { data: recentActivity }
  ] = await Promise.all([
    supabase.from('members').select('*', { count: 'exact', head: true }),
    supabase.from('members').select('*', { count: 'exact', head: true }).eq('status', 'Active'),
    supabase.from('attendance_log').select('*', { count: 'exact', head: true }).eq('attendance_date', new Date().toISOString().split('T')[0]),
    supabase.from('court_bookings').select('*', { count: 'exact', head: true }).eq('booking_date', new Date().toISOString().split('T')[0]),
    supabase.from('members').select('id, name, membership_expiry_date').eq('status', 'Active').gte('membership_expiry_date', new Date().toISOString().split('T')[0]).lte('membership_expiry_date', new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]),
    supabase.from('attendance_log').select(`
      id,
      sign_in_method,
      created_at,
      members (name, membership_type)
    `).eq('attendance_date', new Date().toISOString().split('T')[0]).order('created_at', { ascending: false }).limit(5)
  ])

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Cercle Sportif de Kigali - Reception Dashboard
          </h1>
          <p className="text-gray-600">
            Welcome back! Here's what's happening at CSK today.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Members</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalMembersCount || 0}</div>
              <p className="text-xs text-muted-foreground">
                {activeMembersCount || 0} active members
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Attendance</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{todayAttendanceCount || 0}</div>
              <p className="text-xs text-muted-foreground">
                Check-ins today
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Court Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{todayBookingsCount || 0}</div>
              <p className="text-xs text-muted-foreground">
                Bookings today
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{expiringMembers?.length || 0}</div>
              <p className="text-xs text-muted-foreground">
                Memberships expiring in 7 days
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common reception tasks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Link href="/csk/check-in">
                <Button className="w-full justify-start" size="lg">
                  <Clock className="mr-2 h-4 w-4" />
                  Member Check-in
                </Button>
              </Link>
              <Link href="/csk/members">
                <Button variant="outline" className="w-full justify-start" size="lg">
                  <Users className="mr-2 h-4 w-4" />
                  Manage Members
                </Button>
              </Link>
              <Button variant="outline" className="w-full justify-start" size="lg">
                <Calendar className="mr-2 h-4 w-4" />
                Manage Court Bookings
              </Button>
              <Button variant="outline" className="w-full justify-start" size="lg">
                <TrendingUp className="mr-2 h-4 w-4" />
                View Reports
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest member check-ins today</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity && recentActivity.length > 0 ? (
                  recentActivity.map((activity: any) => (
                    <div key={activity.id} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{activity.members?.name || 'Unknown Member'}</p>
                        <p className="text-xs text-muted-foreground">
                          Checked in via {activity.sign_in_method}
                        </p>
                      </div>
                      <Badge variant="secondary">
                        {new Date(activity.created_at).toLocaleTimeString()}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">No check-ins today</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Expiring Memberships Alert */}
        {expiringMembers && expiringMembers.length > 0 && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardHeader>
              <CardTitle className="text-yellow-800 flex items-center">
                <AlertTriangle className="mr-2 h-5 w-5" />
                Memberships Expiring Soon
              </CardTitle>
              <CardDescription className="text-yellow-700">
                The following members have memberships expiring within 7 days
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {expiringMembers.slice(0, 5).map((member: any) => (
                  <div key={member.id} className="flex items-center justify-between p-2 bg-white rounded">
                    <span className="font-medium">{member.name}</span>
                    <Badge variant="outline" className="text-yellow-700 border-yellow-300">
                      Expires {new Date(member.membership_expiry_date).toLocaleDateString()}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}