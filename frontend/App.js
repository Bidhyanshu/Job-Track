
// StAuth10244: I BIdhyanshu Poudel,000933144 certify that this material is my original work. No other person's work has been used without due acknowledgement. I have not made my work available to anyone else
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

const API_URL = 'http://localhost:3001/api';

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [companyName, setCompanyName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [location, setLocation] = useState('');
  const [dateApplied, setDateApplied] = useState('');
  const [status, setStatus] = useState('Applied');

  const [editingId, setEditingId] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);

  const statuses = [
    'Applied',
    'Under Review',
    'Interview',
    'Offer',
    'Rejected',
  ];

  // Get all applications from the backend
  const loadJobs = async () => {
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/`);

      if (!response.ok) {
        throw new Error('Could not load applications');
      }

      const data = await response.json();
      setJobs(data);
    } catch (error) {
      setMessage('Unable to connect to JobTrack server.');
    } finally {
      setLoading(false);
    }
  };

  // Load applications when the app opens
  useEffect(() => {
    loadJobs();
  }, []);

  // Clear the form
  const clearForm = () => {
    setCompanyName('');
    setJobTitle('');
    setLocation('');
    setDateApplied('');
    setStatus('Applied');
    setEditingId(null);
  };

  // Add or update an application
  const saveJob = async () => {
    if (
      !companyName.trim() ||
      !jobTitle.trim() ||
      !location.trim() ||
      !dateApplied.trim() ||
      !status
    ) {
      setMessage('Please complete all fields.');
      return;
    }

    const job = {
      companyName: companyName.trim(),
      jobTitle: jobTitle.trim(),
      location: location.trim(),
      dateApplied: dateApplied.trim(),
      status,
    };

    try {
      const url = editingId
        ? `${API_URL}/${editingId}`
        : `${API_URL}/`;

      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(job),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Something went wrong');
      }

      setMessage(
        editingId
          ? 'Application updated successfully!'
          : 'Application added successfully!'
      );

      clearForm();
      loadJobs();
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Get one application using its ID
  const viewJob = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setSelectedJob(data);
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Load application details into the form
  const editJob = (job) => {
    setCompanyName(job.companyName);
    setJobTitle(job.jobTitle);
    setLocation(job.location);
    setDateApplied(job.dateApplied);
    setStatus(job.status);
    setEditingId(job.id);
    setSelectedJob(null);
  };

  // Delete one application
  const deleteJob = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error);
      }

      setMessage('Application deleted successfully!');
      setSelectedJob(null);
      loadJobs();
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Delete the entire collection
  const deleteAllJobs = async () => {
    if (jobs.length === 0) {
      setMessage('There are no applications to delete.');
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to delete all applications?'
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Unable to delete applications');
      }

      setJobs([]);
      setSelectedJob(null);
      clearForm();
      setMessage('All applications deleted.');
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Replace the entire collection
  const replaceCollection = async () => {
    const confirmed = window.confirm(
      'Replace the entire database collection with the currently displayed applications?'
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(jobs),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error);
      }

      setMessage('Entire collection saved successfully!');
      loadJobs();
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Count applications by status
  const interviews = jobs.filter(
    (job) => job.status === 'Interview'
  ).length;

  const offers = jobs.filter(
    (job) => job.status === 'Offer'
  ).length;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>JobTrack.</Text>
        <Text style={styles.headerText}>
          Your career journey, organized.
        </Text>
      </View>

      <View style={styles.content}>

        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>
          Keep track of your job search in one place.
        </Text>

        {/* Statistics */}
        <View style={styles.statsContainer}>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{jobs.length}</Text>
            <Text style={styles.statLabel}>Applications</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{interviews}</Text>
            <Text style={styles.statLabel}>Interviews</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{offers}</Text>
            <Text style={styles.statLabel}>Offers</Text>
          </View>

        </View>

        {/* Add or Edit Application */}
        <View style={styles.formCard}>

          <Text style={styles.sectionTitle}>
            {editingId ? 'Edit Application' : 'Add New Application'}
          </Text>

          <Text style={styles.label}>Company Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Microsoft"
            value={companyName}
            onChangeText={setCompanyName}
          />

          <Text style={styles.label}>Job Title</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Software Developer"
            value={jobTitle}
            onChangeText={setJobTitle}
          />

          <Text style={styles.label}>Location</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Hamilton"
            value={location}
            onChangeText={setLocation}
          />

          <Text style={styles.label}>Date Applied</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            value={dateApplied}
            onChangeText={setDateApplied}
          />

          <Text style={styles.label}>Application Status</Text>

          <View style={styles.statusContainer}>
            {statuses.map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.statusButton,
                  status === item && styles.selectedStatus,
                ]}
                onPress={() => setStatus(item)}
              >
                <Text
                  style={[
                    styles.statusText,
                    status === item && styles.selectedStatusText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={saveJob}
          >
            <Text style={styles.primaryButtonText}>
              {editingId ? 'Update Application' : '+ Add Application'}
            </Text>
          </TouchableOpacity>

          {editingId !== null && (
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={clearForm}
            >
              <Text style={styles.cancelText}>Cancel Editing</Text>
            </TouchableOpacity>
          )}

        </View>

        {/* Individual Application Details */}
        {selectedJob && (
          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>Application Details</Text>

            <Text style={styles.detailText}>
              Company: {selectedJob.companyName}
            </Text>

            <Text style={styles.detailText}>
              Position: {selectedJob.jobTitle}
            </Text>

            <Text style={styles.detailText}>
              Location: {selectedJob.location}
            </Text>

            <Text style={styles.detailText}>
              Applied: {selectedJob.dateApplied}
            </Text>

            <Text style={styles.detailText}>
              Status: {selectedJob.status}
            </Text>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setSelectedJob(null)}
            >
              <Text style={styles.cancelText}>Close Details</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Applications List */}
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>My Applications</Text>

          <TouchableOpacity onPress={loadJobs}>
            <Text style={styles.refreshText}>Refresh</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" />
        ) : jobs.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No applications yet</Text>
            <Text style={styles.emptyText}>
              Add your first job application to get started.
            </Text>
          </View>
        ) : (
          jobs.map((job) => (
            <View key={job.id} style={styles.jobCard}>

              <View style={styles.jobInfo}>
                <Text style={styles.companyName}>
                  {job.companyName}
                </Text>

                <Text style={styles.jobTitle}>
                  {job.jobTitle}
                </Text>

                <Text style={styles.jobLocation}>
                  {job.location} · {job.dateApplied}
                </Text>

                <Text style={styles.jobStatus}>
                  {job.status}
                </Text>
              </View>

              <View style={styles.actions}>

                <TouchableOpacity
                  onPress={() => viewJob(job.id)}
                  style={styles.viewButton}
                >
                  <Text style={styles.actionText}>View</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => editJob(job)}
                  style={styles.editButton}
                >
                  <Text style={styles.actionText}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => deleteJob(job.id)}
                  style={styles.deleteButton}
                >
                  <Text style={styles.actionText}>Delete</Text>
                </TouchableOpacity>

              </View>

            </View>
          ))
        )}

        {/* Collection Management */}
        <View style={styles.collectionActions}>

          <TouchableOpacity
            style={styles.replaceButton}
            onPress={replaceCollection}
          >
            <Text style={styles.actionText}>
              Save Entire Collection
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteAllButton}
            onPress={deleteAllJobs}
          >
            <Text style={styles.actionText}>
              Delete All Applications
            </Text>
          </TouchableOpacity>

        </View>

        {message !== '' && (
          <Text style={styles.message}>{message}</Text>
        )}

        <Text style={styles.footer}>
          JobTrack © 2026 · Stay organized. Keep moving forward.
        </Text>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FA',
  },

  header: {
    backgroundColor: '#172554',
    padding: 30,
    paddingTop: 45,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
  },

  headerText: {
    color: '#CBD5E1',
    marginTop: 5,
    fontSize: 14,
  },

  content: {
    width: '100%',
    maxWidth: 850,
    alignSelf: 'center',
    padding: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#172554',
    marginTop: 10,
  },

  subtitle: {
    color: '#64748B',
    marginTop: 5,
    marginBottom: 20,
  },

  statsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 25,
  },

  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },

  statNumber: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#2563EB',
  },

  statLabel: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 5,
  },

  formCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 14,
    marginBottom: 25,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#172554',
    marginBottom: 15,
  },

  label: {
    fontWeight: '600',
    color: '#334155',
    marginBottom: 7,
    marginTop: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#FFFFFF',
  },

  statusContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginVertical: 12,
  },

  statusButton: {
    padding: 9,
    borderRadius: 7,
    backgroundColor: '#E2E8F0',
  },

  selectedStatus: {
    backgroundColor: '#2563EB',
  },

  statusText: {
    color: '#334155',
    fontSize: 12,
  },

  selectedStatusText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  primaryButton: {
    backgroundColor: '#2563EB',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  cancelButton: {
    padding: 12,
    alignItems: 'center',
  },

  cancelText: {
    color: '#64748B',
    fontWeight: '600',
  },

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  refreshText: {
    color: '#2563EB',
    fontWeight: 'bold',
  },

  emptyCard: {
    backgroundColor: '#FFFFFF',
    padding: 30,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#172554',
  },

  emptyText: {
    color: '#64748B',
    marginTop: 8,
  },

  jobCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2563EB',
  },

  jobInfo: {
    marginBottom: 15,
  },

  companyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172554',
  },

  jobTitle: {
    color: '#475569',
    marginTop: 4,
  },

  jobLocation: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 5,
  },

  jobStatus: {
    color: '#2563EB',
    fontWeight: 'bold',
    marginTop: 8,
  },

  actions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },

  viewButton: {
    backgroundColor: '#475569',
    padding: 9,
    borderRadius: 6,
  },

  editButton: {
    backgroundColor: '#2563EB',
    padding: 9,
    borderRadius: 6,
  },

  deleteButton: {
    backgroundColor: '#DC2626',
    padding: 9,
    borderRadius: 6,
  },

  actionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  collectionActions: {
    marginTop: 15,
    gap: 10,
  },

  replaceButton: {
    backgroundColor: '#475569',
    padding: 13,
    borderRadius: 8,
    alignItems: 'center',
  },

  deleteAllButton: {
    backgroundColor: '#B91C1C',
    padding: 13,
    borderRadius: 8,
    alignItems: 'center',
  },

  detailText: {
    color: '#334155',
    marginBottom: 10,
    fontSize: 14,
  },

  message: {
    color: '#2563EB',
    textAlign: 'center',
    marginTop: 15,
    fontWeight: '600',
  },

  footer: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 30,
    marginBottom: 30,
  },
});