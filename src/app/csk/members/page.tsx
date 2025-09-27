'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { createClient } from '@/supabase/client'
import { Plus, Search, Edit, Trash2, Users, Calendar, AlertTriangle } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'

interface Member {
  id: string
  name: string
  company_name?: string
  membership_type: string
  membership_start_date: string
  membership_expiry_date: string
  status: string
  email: string
  phone_number: string
  card_id?: string
  otp_code?: string
  created_at: string
}

export default function MemberManagement() {
  const [members, setMembers] = useState<Member[]>([])
  const [filteredMembers, setFilteredMembers] = useState<Member[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [membershipFilter, setMembershipFilter] = useState('All')
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<Member | null>(null)
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    company_name: '',
    membership_type: 'Monthly',
    membership_start_date: new Date().toISOString().split('T')[0],
    membership_expiry_date: '',
    email: '',
    phone_number: '',
    card_id: '',
    otp_code: ''
  })

  const supabase = createClient()
  const { toast } = useToast()

  useEffect(() => {
    loadMembers()
  }, [])

  useEffect(() => {
    filterMembers()
  }, [members, searchQuery, statusFilter, membershipFilter])

  const loadMembers = async () => {
    try {
      const { data, error } = await supabase
        .from('members')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setMembers(data || [])
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load members",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const filterMembers = () => {
    let filtered = members

    if (searchQuery) {
      filtered = filtered.filter(member =>
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (member.company_name && member.company_name.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    }

    if (statusFilter !== 'All') {
      filtered = filtered.filter(member => member.status === statusFilter)
    }

    if (membershipFilter !== 'All') {
      filtered = filtered.filter(member => member.membership_type === membershipFilter)
    }

    setFilteredMembers(filtered)
  }

  const calculateExpiryDate = (startDate: string, membershipType: string) => {
    const start = new Date(startDate)
    let expiry = new Date(start)

    switch (membershipType) {
      case 'Daily':
        expiry.setDate(start.getDate() + 1)
        break
      case 'Monthly':
        expiry.setMonth(start.getMonth() + 1)
        break
      case '3 Months':
        expiry.setMonth(start.getMonth() + 3)
        break
      case '6 Months':
        expiry.setMonth(start.getMonth() + 6)
        break
      case 'Yearly':
        expiry.setFullYear(start.getFullYear() + 1)
        break
    }

    return expiry.toISOString().split('T')[0]
  }

  const handleFormChange = (field: string, value: string) => {
    const newFormData = { ...formData, [field]: value }
    
    // Auto-calculate expiry date when start date or membership type changes
    if (field === 'membership_start_date' || field === 'membership_type') {
      newFormData.membership_expiry_date = calculateExpiryDate(
        field === 'membership_start_date' ? value : newFormData.membership_start_date,
        field === 'membership_type' ? value : newFormData.membership_type
      )
    }

    setFormData(newFormData)
  }

  const generateOTP = () => {
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    setFormData({ ...formData, otp_code: otp })
  }

  const generateCardId = () => {
    const cardId = 'CARD' + Math.floor(1000 + Math.random() * 9000).toString()
    setFormData({ ...formData, card_id: cardId })
  }

  const saveMember = async () => {
    try {
      const memberData = {
        ...formData,
        company_name: formData.company_name || null,
        card_id: formData.card_id || null,
        otp_code: formData.otp_code || null,
        status: 'Active'
      }

      if (editingMember) {
        const { error } = await supabase
          .from('members')
          .update(memberData)
          .eq('id', editingMember.id)

        if (error) throw error
        toast({ title: "Success", description: "Member updated successfully" })
      } else {
        const { error } = await supabase
          .from('members')
          .insert(memberData)

        if (error) throw error
        toast({ title: "Success", description: "Member registered successfully" })
      }

      setIsDialogOpen(false)
      resetForm()
      loadMembers()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save member",
        variant: "destructive"
      })
    }
  }

  const deleteMember = async (id: string) => {
    if (!confirm('Are you sure you want to delete this member?')) return

    try {
      const { error } = await supabase
        .from('members')
        .delete()
        .eq('id', id)

      if (error) throw error
      toast({ title: "Success", description: "Member deleted successfully" })
      loadMembers()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete member",
        variant: "destructive"
      })
    }
  }

  const editMember = (member: Member) => {
    setEditingMember(member)
    setFormData({
      name: member.name,
      company_name: member.company_name || '',
      membership_type: member.membership_type,
      membership_start_date: member.membership_start_date,
      membership_expiry_date: member.membership_expiry_date,
      email: member.email,
      phone_number: member.phone_number,
      card_id: member.card_id || '',
      otp_code: member.otp_code || ''
    })
    setIsDialogOpen(true)
  }

  const resetForm = () => {
    setEditingMember(null)
    setFormData({
      name: '',
      company_name: '',
      membership_type: 'Monthly',
      membership_start_date: new Date().toISOString().split('T')[0],
      membership_expiry_date: '',
      email: '',
      phone_number: '',
      card_id: '',
      otp_code: ''
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800'
      case 'Expired': return 'bg-red-100 text-red-800'
      case 'Guest': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const isExpiringSoon = (expiryDate: string) => {
    const today = new Date()
    const expiry = new Date(expiryDate)
    const diffTime = expiry.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays <= 7 && diffDays >= 0
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Member Management</h1>
          <p className="text-gray-600">Manage CSK members and memberships</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Members</p>
                  <p className="text-2xl font-bold">{members.length}</p>
                </div>
                <Users className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active</p>
                  <p className="text-2xl font-bold text-green-600">
                    {members.filter(m => m.status === 'Active').length}
                  </p>
                </div>
                <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                  <div className="h-4 w-4 bg-green-500 rounded-full"></div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Expired</p>
                  <p className="text-2xl font-bold text-red-600">
                    {members.filter(m => m.status === 'Expired').length}
                  </p>
                </div>
                <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
                  <div className="h-4 w-4 bg-red-500 rounded-full"></div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Expiring Soon</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {members.filter(m => isExpiringSoon(m.membership_expiry_date)).length}
                  </p>
                </div>
                <AlertTriangle className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Actions */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex flex-col md:flex-row gap-4 flex-1">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search members..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full md:w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Status</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Expired">Expired</SelectItem>
                    <SelectItem value="Guest">Guest</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={membershipFilter} onValueChange={setMembershipFilter}>
                  <SelectTrigger className="w-full md:w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Types</SelectItem>
                    <SelectItem value="Daily">Daily</SelectItem>
                    <SelectItem value="Monthly">Monthly</SelectItem>
                    <SelectItem value="3 Months">3 Months</SelectItem>
                    <SelectItem value="6 Months">6 Months</SelectItem>
                    <SelectItem value="Yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={resetForm}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Member
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>
                      {editingMember ? 'Edit Member' : 'Register New Member'}
                    </DialogTitle>
                    <DialogDescription>
                      {editingMember ? 'Update member information' : 'Add a new member to CSK'}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleFormChange('name', e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company">Company Name</Label>
                      <Input
                        id="company"
                        value={formData.company_name}
                        onChange={(e) => handleFormChange('company_name', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleFormChange('email', e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        value={formData.phone_number}
                        onChange={(e) => handleFormChange('phone_number', e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="membership_type">Membership Type *</Label>
                      <Select
                        value={formData.membership_type}
                        onValueChange={(value) => handleFormChange('membership_type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Daily">Daily</SelectItem>
                          <SelectItem value="Monthly">Monthly</SelectItem>
                          <SelectItem value="3 Months">3 Months</SelectItem>
                          <SelectItem value="6 Months">6 Months</SelectItem>
                          <SelectItem value="Yearly">Yearly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="start_date">Start Date *</Label>
                      <Input
                        id="start_date"
                        type="date"
                        value={formData.membership_start_date}
                        onChange={(e) => handleFormChange('membership_start_date', e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="expiry_date">Expiry Date</Label>
                      <Input
                        id="expiry_date"
                        type="date"
                        value={formData.membership_expiry_date}
                        onChange={(e) => handleFormChange('membership_expiry_date', e.target.value)}
                        readOnly
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="card_id">Card ID</Label>
                      <div className="flex space-x-2">
                        <Input
                          id="card_id"
                          value={formData.card_id}
                          onChange={(e) => handleFormChange('card_id', e.target.value)}
                        />
                        <Button type="button" variant="outline" onClick={generateCardId}>
                          Generate
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="otp_code">OTP Code</Label>
                      <div className="flex space-x-2">
                        <Input
                          id="otp_code"
                          value={formData.otp_code}
                          onChange={(e) => handleFormChange('otp_code', e.target.value)}
                        />
                        <Button type="button" variant="outline" onClick={generateOTP}>
                          Generate
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2 mt-6">
                    <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={saveMember}>
                      {editingMember ? 'Update Member' : 'Register Member'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        {/* Members Table */}
        <Card>
          <CardHeader>
            <CardTitle>Members ({filteredMembers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading members...</div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead>Membership</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Expiry Date</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMembers.map((member) => (
                      <TableRow key={member.id}>
                        <TableCell className="font-medium">{member.name}</TableCell>
                        <TableCell>{member.company_name || '-'}</TableCell>
                        <TableCell>{member.membership_type}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Badge className={getStatusColor(member.status)}>
                              {member.status}
                            </Badge>
                            {isExpiringSoon(member.membership_expiry_date) && (
                              <AlertTriangle className="h-4 w-4 text-yellow-500" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className={isExpiringSoon(member.membership_expiry_date) ? 'text-yellow-600 font-medium' : ''}>
                            {new Date(member.membership_expiry_date).toLocaleDateString()}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{member.email}</div>
                            <div className="text-gray-500">{member.phone_number}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => editMember(member)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => deleteMember(member.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {filteredMembers.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No members found matching your criteria
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}