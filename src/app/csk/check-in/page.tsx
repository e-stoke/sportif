'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { createClient } from '@/supabase/client'
import { Search, Clock, CheckCircle, AlertCircle, User, CreditCard, Fingerprint, Eye } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'

interface Member {
  id: string
  name: string
  company_name?: string
  membership_type: string
  membership_expiry_date: string
  status: string
  email: string
  phone_number: string
  card_id?: string
  otp_code?: string
}

export default function MemberCheckIn() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMember, setSelectedMember] = useState<Member | null>(null)
  const [searchResults, setSearchResults] = useState<Member[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [isCheckingIn, setIsCheckingIn] = useState(false)
  const [signInMethod, setSignInMethod] = useState<'OTP' | 'Fingerprint' | 'Card' | 'Face Recognition'>('Card')
  const [notes, setNotes] = useState('')
  const [recentCheckIns, setRecentCheckIns] = useState<any[]>([])
  
  const supabase = createClient()
  const { toast } = useToast()

  const searchMembers = async () => {
    if (!searchQuery.trim()) return
    
    setIsSearching(true)
    try {
      const { data, error } = await supabase
        .from('members')
        .select('*')
        .or(`name.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%,card_id.ilike.%${searchQuery}%,otp_code.ilike.%${searchQuery}%`)
        .limit(10)

      if (error) throw error
      setSearchResults(data || [])
    } catch (error) {
      toast({
        title: "Search Error",
        description: "Failed to search members",
        variant: "destructive"
      })
    } finally {
      setIsSearching(false)
    }
  }

  const selectMember = (member: Member) => {
    setSelectedMember(member)
    setSearchResults([])
    setSearchQuery('')
  }

  const checkInMember = async () => {
    if (!selectedMember) return

    // Check if membership is active and not expired
    const today = new Date().toISOString().split('T')[0]
    const expiryDate = selectedMember.membership_expiry_date

    if (selectedMember.status !== 'Active') {
      toast({
        title: "Check-in Failed",
        description: `Member status is ${selectedMember.status}. Cannot check in.`,
        variant: "destructive"
      })
      return
    }

    if (expiryDate < today) {
      toast({
        title: "Check-in Failed",
        description: "Membership has expired. Please renew membership first.",
        variant: "destructive"
      })
      return
    }

    setIsCheckingIn(true)
    try {
      const { error } = await supabase
        .from('attendance_log')
        .insert({
          member_id: selectedMember.id,
          sign_in_method: signInMethod,
          notes: notes.trim() || null,
          receptionist_override: false
        })

      if (error) throw error

      toast({
        title: "Check-in Successful",
        description: `${selectedMember.name} has been checked in successfully.`,
      })

      // Reset form
      setSelectedMember(null)
      setNotes('')
      loadRecentCheckIns()
    } catch (error) {
      toast({
        title: "Check-in Failed",
        description: "Failed to record check-in",
        variant: "destructive"
      })
    } finally {
      setIsCheckingIn(false)
    }
  }

  const loadRecentCheckIns = async () => {
    try {
      const { data, error } = await supabase
        .from('attendance_log')
        .select(`
          *,
          members (name, membership_type)
        `)
        .eq('attendance_date', new Date().toISOString().split('T')[0])
        .order('created_at', { ascending: false })
        .limit(10)

      if (error) throw error
      setRecentCheckIns(data || [])
    } catch (error) {
      console.error('Failed to load recent check-ins:', error)
    }
  }

  // Load recent check-ins on component mount
  useState(() => {
    loadRecentCheckIns()
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800'
      case 'Expired': return 'bg-red-100 text-red-800'
      case 'Guest': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getSignInIcon = (method: string) => {
    switch (method) {
      case 'Card': return <CreditCard className="h-4 w-4" />
      case 'Fingerprint': return <Fingerprint className="h-4 w-4" />
      case 'Face Recognition': return <Eye className="h-4 w-4" />
      case 'OTP': return <User className="h-4 w-4" />
      default: return <User className="h-4 w-4" />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Member Check-in</h1>
          <p className="text-gray-600">Process member check-ins quickly and efficiently</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Check-in Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="mr-2 h-5 w-5" />
                Member Check-in
              </CardTitle>
              <CardDescription>Search and check in members</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Search */}
              <div className="space-y-2">
                <Label htmlFor="search">Search Member</Label>
                <div className="flex space-x-2">
                  <Input
                    id="search"
                    placeholder="Name, email, card ID, or OTP code..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && searchMembers()}
                  />
                  <Button onClick={searchMembers} disabled={isSearching}>
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Search Results */}
              {searchResults.length > 0 && (
                <div className="space-y-2">
                  <Label>Search Results</Label>
                  <div className="max-h-48 overflow-y-auto space-y-2">
                    {searchResults.map((member) => (
                      <div
                        key={member.id}
                        className="p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
                        onClick={() => selectMember(member)}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{member.name}</p>
                            <p className="text-sm text-gray-600">{member.email}</p>
                            {member.company_name && (
                              <p className="text-sm text-gray-500">{member.company_name}</p>
                            )}
                          </div>
                          <Badge className={getStatusColor(member.status)}>
                            {member.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Selected Member */}
              {selectedMember && (
                <div className="space-y-4 p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg">{selectedMember.name}</h3>
                    <Badge className={getStatusColor(selectedMember.status)}>
                      {selectedMember.status}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Membership Type</p>
                      <p className="font-medium">{selectedMember.membership_type}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Expires</p>
                      <p className="font-medium">
                        {new Date(selectedMember.membership_expiry_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Email</p>
                      <p className="font-medium">{selectedMember.email}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Phone</p>
                      <p className="font-medium">{selectedMember.phone_number}</p>
                    </div>
                  </div>

                  {/* Sign-in Method */}
                  <div className="space-y-2">
                    <Label>Sign-in Method</Label>
                    <Select value={signInMethod} onValueChange={(value: any) => setSignInMethod(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Card">Card</SelectItem>
                        <SelectItem value="Fingerprint">Fingerprint</SelectItem>
                        <SelectItem value="OTP">OTP Code</SelectItem>
                        <SelectItem value="Face Recognition">Face Recognition</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Notes */}
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes (Optional)</Label>
                    <Textarea
                      id="notes"
                      placeholder="Any additional notes..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                    />
                  </div>

                  {/* Check-in Button */}
                  <Button 
                    onClick={checkInMember} 
                    disabled={isCheckingIn}
                    className="w-full"
                    size="lg"
                  >
                    {isCheckingIn ? (
                      <>Processing...</>
                    ) : (
                      <>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Check In Member
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Check-ins */}
          <Card>
            <CardHeader>
              <CardTitle>Today's Check-ins</CardTitle>
              <CardDescription>Recent member check-ins</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentCheckIns.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No check-ins today</p>
                ) : (
                  recentCheckIns.map((checkIn) => (
                    <div key={checkIn.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        {getSignInIcon(checkIn.sign_in_method)}
                        <div>
                          <p className="font-medium">{checkIn.members?.name}</p>
                          <p className="text-sm text-gray-600">
                            {checkIn.members?.membership_type} • {checkIn.sign_in_method}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {new Date(checkIn.created_at).toLocaleTimeString()}
                        </p>
                        {checkIn.receptionist_override && (
                          <Badge variant="outline" className="text-xs">Override</Badge>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}