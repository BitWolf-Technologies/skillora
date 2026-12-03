import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../main.dart';
import '../core/api.dart';
import '../models/course.dart';
import '../providers/providers.dart';
import '../widgets/common.dart';

class BookmarksScreen extends ConsumerWidget {
  const BookmarksScreen({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) => AppFrame(
    title: 'Your saved moments',
    index: 3,
    child: ListView(
      padding: const EdgeInsets.all(22),
      children: [
        const Text(
          'Ideas and insights worth coming back to.',
          style: TextStyle(color: Colors.grey),
        ),
        const SizedBox(height: 20),
        AsyncPanel(
          value: ref.watch(bookmarkProvider),
          retry: () => ref.invalidate(bookmarkProvider),
          builder: (items) => items.isEmpty
              ? const EmptyState(
                  title: 'Keep the good ideas close',
                  text:
                      'Save a lesson while you learn. It will be waiting here.',
                )
              : Column(
                  children: items.where((b) => b['course'] != null).map((b) {
                    final c = b['course'];
                    final list = courseLessons(c);
                    final title = list.firstWhere(
                      (l) => l['_id'] == b['lesson'],
                      orElse: () => {'title': 'Saved lesson'},
                    )['title'];
                    return Card(
                      child: ListTile(
                        contentPadding: const EdgeInsets.all(15),
                        leading: const Icon(Icons.bookmark, color: purple),
                        title: Text(
                          title,
                          style: const TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        subtitle: Text(
                          c['title'],
                          style: const TextStyle(fontSize: 11),
                        ),
                        onTap: () => context.push(
                          '/learn/${c['_id']}?lesson=${b['lesson']}',
                        ),
                        trailing: IconButton(
                          tooltip: 'Remove bookmark',
                          icon: const Icon(Icons.close, size: 18),
                          onPressed: () async {
                            try {
                              await ref
                                  .read(apiProvider)
                                  .delete(
                                    '/bookmarks/${c['_id']}/${b['lesson']}',
                                  );
                              ref.invalidate(bookmarkProvider);
                            } catch (e) {
                              if (context.mounted) {
                                message(context, errorMessage(e));
                              }
                            }
                          },
                        ),
                      ),
                    );
                  }).toList(),
                ),
        ),
      ],
    ),
  );
}

class CertificatesScreen extends ConsumerWidget {
  const CertificatesScreen({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) => AppFrame(
    title: 'Look how far you’ve come.',
    index: 2,
    child: ListView(
      padding: const EdgeInsets.all(22),
      children: [
        const Text(
          'Your next chapter, earned. Fictional demonstration certificates with no accreditation.',
          style: TextStyle(color: Colors.grey, height: 1.8),
        ),
        const SizedBox(height: 20),
        AsyncPanel(
          value: ref.watch(certificateProvider),
          retry: () => ref.invalidate(certificateProvider),
          builder: (items) => items.isEmpty
              ? EmptyState(
                  title: 'Your first achievement is ahead',
                  text: 'Complete all required lessons and pass every required knowledge check.',
                  action: FilledButton(
                    onPressed: () => context.go('/learning'),
                    child: const Text('Keep learning'),
                  ),
                )
              : Column(
                  children: items
                      .map(
                        (c) => Card(
                          child: Padding(
                            padding: const EdgeInsets.all(27),
                            child: Column(
                              children: [
                                const Icon(
                                  Icons.workspace_premium_outlined,
                                  size: 60,
                                  color: Color(0xFFBD964F),
                                ),
                                const SizedBox(height: 20),
                                const Text(
                                  'DEMONSTRATION CERTIFICATE',
                                  style: TextStyle(
                                    color: purple,
                                    fontSize: 9,
                                    letterSpacing: 1.5,
                                  ),
                                ),
                                const SizedBox(height: 18),
                                Text(
                                  c['courseTitle'],
                                  textAlign: TextAlign.center,
                                  style: const TextStyle(
                                    fontSize: 21,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                                const SizedBox(height: 15),
                                Text(c['studentName']),
                                const SizedBox(height: 12),
                                Text(
                                  c['reference'],
                                  style: const TextStyle(
                                    fontSize: 11,
                                    color: purple,
                                  ),
                                ),
                                const SizedBox(height: 18),
                                Wrap(
                                  alignment: WrapAlignment.center,
                                  spacing: 10,
                                  children: [
                                    OutlinedButton.icon(
                                      onPressed: () async {
                                        await Clipboard.setData(
                                          ClipboardData(text: c['reference']),
                                        );
                                        if (context.mounted) {
                                          message(
                                            context,
                                            'Verification reference copied.',
                                          );
                                        }
                                      },
                                      icon: const Icon(Icons.copy, size: 16),
                                      label: const Text('Copy reference'),
                                    ),
                                    FilledButton(
                                      onPressed: () async {
                                        try {
                                          final verified = await ref
                                              .read(apiProvider)
                                              .get(
                                                '/certificates/${c['reference']}',
                                              );
                                          if (context.mounted) {
                                            showDialog(
                                              context: context,
                                              builder: (ctx) => AlertDialog(
                                                title: const Text(
                                                  'A verified step forward',
                                                ),
                                                content: Text(
                                                  '${verified['studentName']} completed ${verified['courseTitle']}. This fictional demo reference is valid in your private workspace.',
                                                ),
                                                actions: [
                                                  TextButton(
                                                    onPressed: () =>
                                                        Navigator.pop(ctx),
                                                    child: const Text('Done'),
                                                  ),
                                                ],
                                              ),
                                            );
                                          }
                                        } catch (e) {
                                          if (context.mounted) {
                                            message(context, errorMessage(e));
                                          }
                                        }
                                      },
                                      child: const Text('Verify'),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 15),
                                const Text(
                                  'Downloadable SVG certificates are available in the web dashboard.',
                                  textAlign: TextAlign.center,
                                  style: TextStyle(
                                    fontSize: 10,
                                    color: Colors.grey,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      )
                      .toList(),
                ),
        ),
      ],
    ),
  );
}

class NotificationsScreen extends ConsumerWidget {
  const NotificationsScreen({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) => AppFrame(
    title: 'A little heads-up',
    child: ListView(
      padding: const EdgeInsets.all(22),
      children: [
        const Text(
          'In-app demo updates only. No email, SMS or push messages are sent.',
          style: TextStyle(color: Colors.grey, fontSize: 11, height: 1.8),
        ),
        const SizedBox(height: 20),
        AsyncPanel(
          value: ref.watch(notificationProvider),
          retry: () => ref.invalidate(notificationProvider),
          builder: (items) => items.isEmpty
              ? const EmptyState(
                  title: 'All quiet for now',
                  text: 'Updates and milestones will appear here.',
                )
              : Column(
                  children: items
                      .map(
                        (n) => Card(
                          child: ListTile(
                            contentPadding: const EdgeInsets.all(18),
                            leading: Icon(
                              n['read'] == true
                                  ? Icons.notifications_none
                                  : Icons.notifications_active_outlined,
                              color: purple,
                            ),
                            title: Text(
                              n['title'],
                              style: const TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                            subtitle: Padding(
                              padding: const EdgeInsets.only(top: 8),
                              child: Text(
                                n['message'],
                                style: const TextStyle(
                                  fontSize: 11,
                                  height: 1.8,
                                ),
                              ),
                            ),
                            trailing: n['read'] == true
                                ? null
                                : IconButton(
                                    tooltip: 'Mark read',
                                    icon: const Icon(Icons.check, size: 18),
                                    onPressed: () async {
                                      try {
                                        await ref
                                            .read(apiProvider)
                                            .patch(
                                              '/notifications/${n['_id']}',
                                              {},
                                            );
                                        ref.invalidate(notificationProvider);
                                      } catch (e) {
                                        if (context.mounted) {
                                          message(context, errorMessage(e));
                                        }
                                      }
                                    },
                                  ),
                          ),
                        ),
                      )
                      .toList(),
                ),
        ),
      ],
    ),
  );
}

class ProfileScreen extends ConsumerStatefulWidget {
  const ProfileScreen({super.key});
  @override
  ConsumerState<ProfileScreen> createState() => _ProfileState();
}

class _ProfileState extends ConsumerState<ProfileScreen> {
  final form = GlobalKey<FormState>();
  late TextEditingController name;
  late TextEditingController bio;
  bool busy = false;
  @override
  void initState() {
    super.initState();
    final user = ref.read(authProvider).valueOrNull!;
    name = TextEditingController(text: user['name']);
    bio = TextEditingController(text: user['bio'] ?? '');
  }

  @override
  void dispose() {
    name.dispose();
    bio.dispose();
    super.dispose();
  }

  Future<void> save() async {
    if (!form.currentState!.validate()) {
      return;
    }
    setState(() => busy = true);
    try {
      final data = await ref.read(apiProvider).patch('/profile', {
        'name': name.text.trim(),
        'bio': bio.text.trim(),
      });
      ref
          .read(authProvider.notifier)
          .update(Map<String, dynamic>.from(data['user']));
      if (mounted) {
        message(context, 'Your profile has been updated.');
      }
    } catch (e) {
      if (mounted) {
        message(context, errorMessage(e));
      }
    } finally {
      if (mounted) {
        setState(() => busy = false);
      }
    }
  }

  Future<void> role(String role) async {
    try {
      await ref.read(authProvider.notifier).role(role);
      refreshLearning(ref);
      if (mounted) {
        context.go('/');
      }
    } catch (e) {
      if (mounted) {
        message(context, errorMessage(e));
      }
    }
  }

  Future<void> reset() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Start a fresh chapter?'),
        content: const Text(
          'This removes your private changes and restores the sample data. Other visitors are unaffected.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Keep my progress'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Reset my demo'),
          ),
        ],
      ),
    );
    if (confirm != true) {
      return;
    }
    setState(() => busy = true);
    try {
      await ref.read(authProvider.notifier).reset();
      refreshLearning(ref);
      ref.invalidate(bookmarkProvider);
      if (mounted) {
        context.go('/');
        message(context, 'Your private demo has been reset.');
      }
    } catch (e) {
      if (mounted) {
        message(context, errorMessage(e));
      }
    } finally {
      if (mounted) {
        setState(() => busy = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final user = ref.watch(authProvider).valueOrNull!;
    return AppFrame(
      title: 'Your space. Your story.',
      child: ListView(
        padding: const EdgeInsets.all(22),
        children: [
          const CircleAvatar(
            radius: 40,
            backgroundColor: Color(0xFFEADAF5),
            child: Icon(Icons.person_outline, size: 45, color: purple),
          ),
          const SizedBox(height: 20),
          Center(
            child: Text(
              user['name'],
              style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w700),
            ),
          ),
          const SizedBox(height: 7),
          Center(
            child: Text(
              user['email'],
              style: const TextStyle(fontSize: 12, color: Colors.grey),
            ),
          ),
          Form(
            key: form,
            child: Column(
              children: [
                const SizedBox(height: 28),
                TextFormField(
                  controller: name,
                  decoration: const InputDecoration(labelText: 'Full name'),
                  maxLength: 100,
                  validator: (v) =>
                      v == null ||
                          v.trim().length < 2 ||
                          RegExp('[<>]').hasMatch(v)
                      ? 'Enter a name using plain text.'
                      : null,
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: bio,
                  decoration: const InputDecoration(labelText: 'Your story'),
                  maxLength: 500,
                  maxLines: 3,
                  validator: (v) => RegExp('[<>]').hasMatch(v ?? '')
                      ? 'Use plain text.'
                      : null,
                ),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton.icon(
                    onPressed: busy ? null : save,
                    icon: const Icon(Icons.check, size: 17),
                    label: const Text('Save changes'),
                  ),
                ),
              ],
            ),
          ),
          const SectionTitle('Make yourself at home'),
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            title: const Text('Dark mode', style: TextStyle(fontSize: 13)),
            secondary: const Icon(Icons.dark_mode_outlined),
            value: ref.watch(themeProvider) == ThemeMode.dark,
            onChanged: (_) => ref.read(themeProvider.notifier).toggle(),
          ),
          if (user['role'] == 'student')
            ListTile(
              contentPadding: EdgeInsets.zero,
              leading: const Icon(Icons.workspace_premium_outlined),
              title: const Text(
                'My certificates',
                style: TextStyle(fontSize: 13),
              ),
              trailing: const Icon(Icons.chevron_right),
              onTap: () => context.push('/certificates'),
            ),
          const SectionTitle('One platform. Three perspectives.'),
          ...['student', 'instructor', 'admin'].map(
            (r) => ListTile(
              contentPadding: EdgeInsets.zero,
              leading: Icon(
                r == 'student'
                    ? Icons.school_outlined
                    : r == 'instructor'
                    ? Icons.menu_book_outlined
                    : Icons.admin_panel_settings_outlined,
              ),
              title: Text(
                r == 'admin'
                    ? 'Administrator'
                    : r == 'student'
                    ? 'Student'
                    : 'Instructor',
                style: const TextStyle(fontSize: 13),
              ),
              trailing: user['role'] == r
                  ? const Icon(Icons.check_circle, color: purple)
                  : const Icon(Icons.chevron_right),
              onTap: busy ? null : () => role(r),
            ),
          ),
          const SizedBox(height: 15),
          OutlinedButton.icon(
            onPressed: busy ? null : reset,
            icon: const Icon(Icons.restart_alt, size: 18),
            label: const Text('Reset my private demo'),
          ),
          TextButton.icon(
            onPressed: busy
                ? null
                : () async {
                    try {
                      await ref.read(authProvider.notifier).logout();
                      if (context.mounted) {
                        context.go('/');
                      }
                    } catch (e) {
                      if (context.mounted) {
                        message(context, errorMessage(e));
                      }
                    }
                  },
            icon: const Icon(Icons.logout, size: 17),
            label: const Text('Sign out'),
          ),
          const SizedBox(height: 20),
          const Center(
            child: Text(
              'Demo Project — Developed by BIT-WOLF',
              style: TextStyle(fontSize: 10, color: Colors.grey),
            ),
          ),
        ],
      ),
    );
  }
}
