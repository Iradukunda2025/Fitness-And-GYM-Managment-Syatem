import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  TextField,
  Typography
} from '@mui/material';
import ChatIcon from '@mui/icons-material/Chat';
import SendIcon from '@mui/icons-material/Send';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const getRequestError = (error, fallback) => {
  const errors = error.response?.data?.errors;
  const validationMessage = Object.values(errors && typeof errors === 'object' ? errors : {})
    .flat()
    .find((message) => typeof message === 'string');

  return validationMessage || error.response?.data?.message || fallback;
};

export default function Messages() {
  const { user } = useAuth();
  const [, setSearchParams] = useSearchParams();
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [contacts, setContacts] = useState([]);
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [openingDialog, setOpeningDialog] = useState(false);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [dialogMessage, setDialogMessage] = useState('');
  const [dialogError, setDialogError] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, severity: 'success', message: '' });
  const messagesEndRef = useRef(null);
  const activeConversationId = useRef(null);
  const isTrainer = user?.role === 'trainer';
  const canStartConversation = isTrainer || user?.role === 'member';

  const fetchConversations = useCallback(async (preferredId = null, initialLoad = false) => {
    try {
      const response = await api.get('/conversations');
      const items = response.data.data || response.data || [];
      setConversations(items);

      const queryValue = new URLSearchParams(window.location.search).get('conversation_id');
      const queryId = queryValue ? Number(queryValue) : null;
      const selectedId = preferredId || queryId || activeConversationId.current;
      const selectedConversation = items.find((conversation) => Number(conversation.id) === Number(selectedId))
        || items[0]
        || null;

      activeConversationId.current = selectedConversation?.id || null;
      setActiveConversation(selectedConversation);
      if (selectedConversation === null) {
        setMessages([]);
      }
    } catch (error) {
      console.error('Failed to load conversations:', error);
      setSnackbar({
        open: true,
        severity: 'error',
        message: getRequestError(error, 'Could not load your conversations.')
      });
    } finally {
      if (initialLoad) {
        setLoading(false);
      }
    }
  }, []);

  const fetchMessages = useCallback(async (conversationId) => {
    const response = await api.get(`/conversations/${conversationId}/messages`);

    return response.data.messages || [];
  }, []);

  useEffect(() => {
    fetchConversations(null, true);
    const timer = setInterval(() => {
      fetchConversations();
    }, 15000);

    return () => clearInterval(timer);
  }, [fetchConversations]);

  const activeConversationIdValue = activeConversation?.id;

  useEffect(() => {
    if (!activeConversationIdValue) {
      return undefined;
    }

    let isCurrentConversation = true;
    const loadMessages = async () => {
      try {
        const latestMessages = await fetchMessages(activeConversationIdValue);
        if (isCurrentConversation) {
          setMessages(latestMessages);
        }
      } catch (error) {
        if (isCurrentConversation) {
          console.error('Failed to load messages:', error);
          setSnackbar({
            open: true,
            severity: 'error',
            message: getRequestError(error, 'Could not load this conversation.')
          });
        }
      }
    };

    loadMessages();
    const timer = setInterval(loadMessages, 5000);

    return () => {
      isCurrentConversation = false;
      clearInterval(timer);
    };
  }, [activeConversationIdValue, fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getOtherParticipant = (conversation) => {
    if (!conversation) {
      return { name: 'Chat', role: '' };
    }

    return Number(user?.id) === Number(conversation.member_id)
      ? conversation.trainer
      : conversation.member;
  };

  const openNewConversation = async () => {
    setSelectedRecipients([]);
    setDialogMessage('');
    setDialogError('');
    setOpeningDialog(true);
    setLoadingContacts(true);

    try {
      const response = await api.get(isTrainer ? '/trainer/assigned-members' : '/trainers');
      const availableContacts = response.data.data || response.data || [];
      setContacts(availableContacts.filter((contact) => contact.status === 'active'));
    } catch (error) {
      console.error('Failed to load message recipients:', error);
      setSnackbar({
        open: true,
        severity: 'error',
        message: getRequestError(error, 'Could not load available recipients.')
      });
    } finally {
      setLoadingContacts(false);
    }
  };

  const handleRecipientChange = (event) => {
    const value = event.target.value;
    const recipientIds = isTrainer
      ? (Array.isArray(value) ? value : String(value).split(',')).map(Number)
      : (value === '' ? [] : [Number(value)]);

    setSelectedRecipients(recipientIds);
    setDialogError('');
  };

  const handleStartConversation = async () => {
    if (selectedRecipients.length === 0) {
      setDialogError('Choose at least one recipient.');
      return;
    }

    const trimmedMessage = dialogMessage.trim();
    if (isTrainer && selectedRecipients.length > 1 && !trimmedMessage) {
      setDialogError('Enter a message to send privately to each selected member.');
      return;
    }

    setDialogError('');
    setSending(true);
    try {
      if (isTrainer && selectedRecipients.length > 1) {
        const response = await api.post('/conversations/group-messages', {
          member_ids: selectedRecipients,
          message: trimmedMessage
        });
        const firstConversationId = response.data.conversations?.[0]?.id;

        if (firstConversationId) {
          setMessages([]);
          setSearchParams({ conversation_id: String(firstConversationId) });
        }
        await fetchConversations(firstConversationId);
        setSnackbar({
          open: true,
          severity: 'success',
          message: `Private message sent to ${selectedRecipients.length} members.`
        });
      } else {
        const payload = isTrainer
          ? { member_id: selectedRecipients[0] }
          : { trainer_id: selectedRecipients[0] };
        const response = await api.post('/conversations', payload);
        const conversationId = response.data.id;

        if (trimmedMessage) {
          await api.post(`/conversations/${conversationId}/messages`, { message: trimmedMessage });
        }

        setMessages([]);
        setSearchParams({ conversation_id: String(conversationId) });
        await fetchConversations(conversationId);
        setSnackbar({
          open: true,
          severity: 'success',
          message: 'Conversation is ready.'
        });
      }

      setOpeningDialog(false);
      setSelectedRecipients([]);
      setDialogMessage('');
    } catch (error) {
      console.error('Failed to start conversation:', error);
      setSnackbar({
        open: true,
        severity: 'error',
        message: getRequestError(error, 'Could not start this conversation.')
      });
    } finally {
      setSending(false);
    }
  };

  const handleSendMessage = async (event) => {
    event.preventDefault();
    const body = newMessage.trim();
    if (!body || !activeConversation) {
      return;
    }

    const conversationId = activeConversation.id;
    setSending(true);
    try {
      const response = await api.post(`/conversations/${conversationId}/messages`, { message: body });
      if (Number(activeConversationId.current) === Number(conversationId)) {
        setNewMessage('');
        setMessages((currentMessages) => [...currentMessages, response.data.data]);
      }
      await fetchConversations(activeConversationId.current);
      setSnackbar({ open: true, severity: 'success', message: 'Message sent.' });
    } catch (error) {
      console.error('Failed to send message:', error);
      setSnackbar({
        open: true,
        severity: 'error',
        message: getRequestError(error, 'Could not send your message.')
      });
    } finally {
      setSending(false);
    }
  };

  const selectConversation = (conversation) => {
    if (Number(activeConversationId.current) !== Number(conversation.id)) {
      setMessages([]);
    }
    activeConversationId.current = conversation.id;
    setActiveConversation(conversation);
    setSearchParams({ conversation_id: String(conversation.id) });
  };

  const activeOther = getOtherParticipant(activeConversation);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={800} color="#0f172a">
            Private Trainer &amp; Member Messaging
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Send a private message to a trainer or member. Trainer messages to multiple members are delivered as separate private conversations.
          </Typography>
        </Box>
        {canStartConversation && (
          <Button
            variant="contained"
            startIcon={<ChatIcon />}
            onClick={openNewConversation}
          >
            New conversation
          </Button>
        )}
      </Box>

      <Card sx={{ borderRadius: 4, height: '70vh', minHeight: 520, overflow: 'hidden' }}>
        <Grid container sx={{ height: '100%' }}>
          <Grid
            item
            xs={12}
            sm={4}
            sx={{
              borderRight: '1px solid #e2e8f0',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              bgcolor: '#ffffff'
            }}
          >
            <Box sx={{ p: 2.5, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <Typography variant="subtitle1" fontWeight={700}>
                Conversations ({conversations.length})
              </Typography>
            </Box>

            <List sx={{ flexGrow: 1, overflowY: 'auto', p: 1 }}>
              {conversations.length === 0 ? (
                <Box sx={{ p: 3, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    No conversations yet. Start one to contact a trainer or member.
                  </Typography>
                </Box>
              ) : (
                conversations.map((conversation) => {
                  const other = getOtherParticipant(conversation);
                  const isSelected = activeConversation?.id === conversation.id;

                  return (
                    <ListItem key={conversation.id} disablePadding>
                      <ListItemButton
                        selected={isSelected}
                        onClick={() => selectConversation(conversation)}
                        sx={{ borderRadius: 3, mb: 0.5 }}
                      >
                        <ListItemAvatar>
                          <Badge
                            color="error"
                            badgeContent={conversation.unread_count || 0}
                            invisible={!conversation.unread_count}
                          >
                            <Avatar sx={{ bgcolor: isSelected ? 'primary.main' : '#64748b' }}>
                              {other?.name?.charAt(0) || 'U'}
                            </Avatar>
                          </Badge>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography variant="body2" fontWeight={isSelected ? 700 : 600}>
                              {other?.name || 'User'}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="caption" color="text.secondary" noWrap display="block">
                              {conversation.latest_message?.message || `${other?.role?.toUpperCase()} | Private conversation`}
                            </Typography>
                          }
                        />
                      </ListItemButton>
                    </ListItem>
                  );
                })
              )}
            </List>
          </Grid>

          <Grid
            item
            xs={12}
            sm={8}
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              bgcolor: '#f8fafc'
            }}
          >
            {activeConversation ? (
              <>
                <Box
                  sx={{
                    p: 2,
                    px: 3,
                    bgcolor: '#ffffff',
                    borderBottom: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5
                  }}
                >
                  <Avatar sx={{ bgcolor: 'secondary.main', width: 36, height: 36 }}>
                    {activeOther?.name?.charAt(0) || 'U'}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {activeOther?.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {activeOther?.role?.toUpperCase()} • Direct private conversation
                    </Typography>
                  </Box>
                </Box>

                <Box
                  sx={{
                    flexGrow: 1,
                    p: 3,
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1.5
                  }}
                >
                  {messages.length === 0 ? (
                    <Box sx={{ my: 'auto', textAlign: 'center' }}>
                      <ChatIcon sx={{ fontSize: 48, color: '#94a3b8', mb: 1 }} />
                      <Typography variant="body2" color="text.secondary">
                        Start your conversation with {activeOther?.name}. Send a message below.
                      </Typography>
                    </Box>
                  ) : (
                    messages.map((message) => {
                      const isMe = Number(message.sender_id) === Number(user?.id);

                      return (
                        <Box
                          key={message.id}
                          sx={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start' }}
                        >
                          <Paper
                            elevation={0}
                            sx={{
                              p: 1.5,
                              px: 2,
                              maxWidth: '75%',
                              borderRadius: 3,
                              borderBottomRightRadius: isMe ? 0 : 3,
                              borderBottomLeftRadius: isMe ? 3 : 0,
                              bgcolor: isMe ? 'primary.main' : '#ffffff',
                              color: isMe ? '#ffffff' : '#0f172a',
                              border: isMe ? 'none' : '1px solid #e2e8f0'
                            }}
                          >
                            <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                              {message.message}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                display: 'block',
                                textAlign: 'right',
                                mt: 0.5,
                                fontSize: '0.65rem',
                                color: isMe ? 'rgba(255,255,255,0.7)' : 'text.disabled'
                              }}
                            >
                              {new Date(message.created_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </Typography>
                          </Paper>
                        </Box>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </Box>

                <Box
                  component="form"
                  onSubmit={handleSendMessage}
                  sx={{
                    p: 2,
                    bgcolor: '#ffffff',
                    borderTop: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                  }}
                >
                  <TextField
                    fullWidth
                    size="small"
                    placeholder={`Message ${activeOther?.name || ''}`}
                    value={newMessage}
                    onChange={(event) => setNewMessage(event.target.value)}
                    inputProps={{ maxLength: 3000 }}
                    sx={{ bgcolor: '#f8fafc', borderRadius: 2 }}
                  />
                  <IconButton
                    type="submit"
                    color="primary"
                    disabled={sending || !newMessage.trim()}
                    sx={{ p: 1.2, bgcolor: 'primary.main', color: '#fff', '&:hover': { bgcolor: 'primary.dark' } }}
                    aria-label="Send message"
                  >
                    <SendIcon fontSize="small" />
                  </IconButton>
                </Box>
              </>
            ) : (
              <Box sx={{ m: 'auto', textAlign: 'center', p: 4 }}>
                <ChatIcon sx={{ fontSize: 48, color: '#94a3b8', mb: 1 }} />
                <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                  Select a conversation or start a new one.
                </Typography>
                {canStartConversation && (
                  <Button variant="outlined" startIcon={<ChatIcon />} onClick={openNewConversation}>
                    Start a conversation
                  </Button>
                )}
              </Box>
            )}
          </Grid>
        </Grid>
      </Card>

      <Dialog
        open={openingDialog}
        onClose={() => {
          if (!sending) {
            setOpeningDialog(false);
          }
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Start a private conversation</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel id="message-recipient-label">
              {isTrainer ? 'Assigned members' : 'Active trainers'}
            </InputLabel>
            <Select
              labelId="message-recipient-label"
              multiple={isTrainer}
              value={isTrainer ? selectedRecipients : (selectedRecipients[0] || '')}
              onChange={handleRecipientChange}
              inputProps={{ 'aria-label': isTrainer ? 'Select assigned members' : 'Select a trainer' }}
              renderValue={(selected) => {
                const ids = Array.isArray(selected) ? selected.map(Number) : [Number(selected)];
                return contacts
                  .filter((contact) => ids.includes(Number(contact.id)))
                  .map((contact) => contact.name)
                  .join(', ');
              }}
              label={isTrainer ? 'Assigned members' : 'Active trainers'}
              disabled={loadingContacts || contacts.length === 0}
            >
              {contacts.map((contact) => (
                <MenuItem key={contact.id} value={Number(contact.id)}>
                  {isTrainer && <Checkbox checked={selectedRecipients.includes(Number(contact.id))} />}
                  <ListItemText primary={contact.name} secondary={contact.email} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {loadingContacts && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
              <CircularProgress size={24} />
            </Box>
          )}

          {dialogError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {dialogError}
            </Alert>
          )}

          {!loadingContacts && contacts.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              {isTrainer ? 'You do not have any active assigned members.' : 'There are no active trainers available.'}
            </Typography>
          )}

          {selectedRecipients.length <= 1 && (
            <TextField
              fullWidth
              multiline
              minRows={3}
              maxRows={6}
              label="Optional opening message"
              value={dialogMessage}
              onChange={(event) => {
                setDialogMessage(event.target.value);
                setDialogError('');
              }}
              inputProps={{ maxLength: 3000 }}
              sx={{ mt: 2 }}
            />
          )}

          {isTrainer && selectedRecipients.length > 1 && (
            <TextField
              fullWidth
              multiline
              minRows={3}
              maxRows={6}
              required
              label="Message to send privately to each member"
              value={dialogMessage}
              onChange={(event) => {
                setDialogMessage(event.target.value);
                setDialogError('');
              }}
              inputProps={{ maxLength: 3000 }}
              sx={{ mt: 2 }}
            />
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpeningDialog(false)} disabled={sending}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleStartConversation}
            disabled={sending || loadingContacts || selectedRecipients.length === 0}
          >
            {sending
              ? 'Sending...'
              : (isTrainer && selectedRecipients.length > 1
                ? `Send privately to ${selectedRecipients.length} members`
                : 'Open conversation')}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
