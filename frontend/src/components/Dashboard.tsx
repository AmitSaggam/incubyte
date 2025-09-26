import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../contexts/AuthContext'

interface Sweet {
  id: number
  name: string
  category: string
  price: number
  quantity: number
}

const Dashboard: React.FC = () => {
  const { user, logout, isAdmin } = useAuth()
  const [sweets, setSweets] = useState<Sweet[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [priceRange, setPriceRange] = useState({ min: '', max: '' })
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingSweet, setEditingSweet] = useState<Sweet | null>(null)

  // Add/Edit form state
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    quantity: ''
  })

  useEffect(() => {
    fetchSweets()
  }, [])

  const fetchSweets = async () => {
    try {
      const response = await axios.get('/api/sweets')
      setSweets(response.data)
    } catch (err) {
      setError('Failed to fetch sweets')
    } finally {
      setLoading(false)
    }
  }

  const searchSweets = async () => {
    try {
      const params = new URLSearchParams()
      if (searchTerm) params.append('name', searchTerm)
      if (selectedCategory) params.append('category', selectedCategory)
      if (priceRange.min) params.append('minPrice', priceRange.min)
      if (priceRange.max) params.append('maxPrice', priceRange.max)

      const response = await axios.get(`/api/sweets/search?${params}`)
      setSweets(response.data)
    } catch (err) {
      setError('Search failed')
    }
  }

  const handlePurchase = async (sweetId: number, quantity: number) => {
    try {
      await axios.post(`/api/sweets/${sweetId}/purchase`, { quantity })
      fetchSweets()
      alert('Purchase successful!')
    } catch (err) {
      alert('Purchase failed')
    }
  }

  const handleAddSweet = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await axios.post('/api/sweets', formData)
      setShowAddForm(false)
      setFormData({ name: '', category: '', price: '', quantity: '' })
      fetchSweets()
    } catch (err) {
      alert('Failed to add sweet')
    }
  }

  const handleEditSweet = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingSweet) return

    try {
      await axios.put(`/api/sweets/${editingSweet.id}`, formData)
      setEditingSweet(null)
      setFormData({ name: '', category: '', price: '', quantity: '' })
      fetchSweets()
    } catch (err) {
      alert('Failed to update sweet')
    }
  }

  const handleDeleteSweet = async (sweetId: number) => {
    if (!confirm('Are you sure you want to delete this sweet?')) return

    try {
      await axios.delete(`/api/sweets/${sweetId}`)
      fetchSweets()
    } catch (err) {
      alert('Failed to delete sweet')
    }
  }

  const handleRestock = async (sweetId: number, quantity: number) => {
    try {
      await axios.post(`/api/sweets/${sweetId}/restock`, { quantity })
      fetchSweets()
      alert('Restock successful!')
    } catch (err) {
      alert('Restock failed')
    }
  }

  const openEditForm = (sweet: Sweet) => {
    setEditingSweet(sweet)
    setFormData({
      name: sweet.name,
      category: sweet.category,
      price: sweet.price.toString(),
      quantity: sweet.quantity.toString()
    })
  }

  const resetForm = () => {
    setShowAddForm(false)
    setEditingSweet(null)
    setFormData({ name: '', category: '', price: '', quantity: '' })
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Sweet Shop</h1>
              <p className="text-gray-600">Welcome, {user?.email}</p>
            </div>
            <div className="flex items-center space-x-4">
              {isAdmin && (
                <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                  Admin
                </span>
              )}
              <button
                onClick={logout}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Search & Filter</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2"
            />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="">All Categories</option>
              <option value="Traditional">Traditional</option>
              <option value="Milk">Milk</option>
              <option value="Dry">Dry</option>
            </select>
            <input
              type="number"
              placeholder="Min Price"
              value={priceRange.min}
              onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
              className="border border-gray-300 rounded-md px-3 py-2"
            />
            <input
              type="number"
              placeholder="Max Price"
              value={priceRange.max}
              onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
              className="border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
          <button
            onClick={searchSweets}
            className="mt-4 bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700"
          >
            Search
          </button>
          <button
            onClick={fetchSweets}
            className="mt-4 ml-2 bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
          >
            Reset
          </button>
        </div>

        {/* Admin Actions */}
        {isAdmin && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Admin Actions</h2>
              <button
                onClick={() => setShowAddForm(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
              >
                Add New Sweet
              </button>
            </div>
          </div>
        )}

        {/* Add/Edit Form */}
        {(showAddForm || editingSweet) && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">
              {editingSweet ? 'Edit Sweet' : 'Add New Sweet'}
            </h2>
            <form onSubmit={editingSweet ? handleEditSweet : handleAddSweet}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Sweet Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="border border-gray-300 rounded-md px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                  className="border border-gray-300 rounded-md px-3 py-2"
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Price"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                  className="border border-gray-300 rounded-md px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Quantity"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  required
                  className="border border-gray-300 rounded-md px-3 py-2"
                />
              </div>
              <div className="mt-4">
                <button
                  type="submit"
                  className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 mr-2"
                >
                  {editingSweet ? 'Update' : 'Add'} Sweet
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Sweets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sweets.map((sweet) => (
            <div key={sweet.id} className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-semibold text-gray-900">{sweet.name}</h3>
              <p className="text-gray-600">{sweet.category}</p>
              <p className="text-lg font-bold text-purple-600">₹{sweet.price}</p>
              <p className="text-sm text-gray-500">
                Quantity: {sweet.quantity} {sweet.quantity === 0 && '(Out of Stock)'}
              </p>

              <div className="mt-4 space-y-2">
                {/* Purchase Button */}
                <button
                  onClick={() => {
                    const quantity = prompt('Enter quantity to purchase:')
                    if (quantity && parseInt(quantity) > 0) {
                      handlePurchase(sweet.id, parseInt(quantity))
                    }
                  }}
                  disabled={sweet.quantity === 0}
                  className={`w-full py-2 px-4 rounded-md font-medium ${
                    sweet.quantity === 0
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-purple-600 text-white hover:bg-purple-700'
                  }`}
                >
                  Purchase
                </button>

                {/* Admin Actions */}
                {isAdmin && (
                  <div className="flex space-x-2">
                    <button
                      onClick={() => openEditForm(sweet)}
                      className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        const quantity = prompt('Enter quantity to restock:')
                        if (quantity && parseInt(quantity) > 0) {
                          handleRestock(sweet.id, parseInt(quantity))
                        }
                      }}
                      className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700"
                    >
                      Restock
                    </button>
                    <button
                      onClick={() => handleDeleteSweet(sweet.id)}
                      className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {sweets.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No sweets found</p>
          </div>
        )}

        {error && (
          <div className="mt-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
