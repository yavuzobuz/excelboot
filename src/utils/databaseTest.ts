import { supabase } from '../lib/supabase';

export class DatabaseTest {
  static async testConnection(): Promise<{
    connected: boolean;
    error?: string;
    tables?: string[];
  }> {
    try {
      // Test basic connection
      const { data, error } = await supabase
        .from('information_schema.tables')
        .select('table_name')
        .eq('table_schema', 'public');

      if (error) {
        return { connected: false, error: error.message };
      }

      const tableNames = data?.map(row => row.table_name) || [];
      return { connected: true, tables: tableNames };
    } catch (error) {
      return { 
        connected: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  static async testUserHistoryTable(): Promise<{
    exists: boolean;
    canRead: boolean;
    canWrite: boolean;
    error?: string;
  }> {
    try {
      // Test if table exists and we can read from it
      const { data: readData, error: readError } = await supabase
        .from('user_history')
        .select('id')
        .limit(1);

      if (readError) {
        if (readError.code === 'PGRST116' || readError.message.includes('does not exist')) {
          return { exists: false, canRead: false, canWrite: false, error: 'Table does not exist' };
        }
        return { exists: true, canRead: false, canWrite: false, error: readError.message };
      }

      // Test if we can write (insert a dummy record and immediately delete it)
      const dummyId = crypto.randomUUID();
      const testUserId = '00000000-0000-0000-0000-000000000000';
      
      const { error: writeError } = await supabase
        .from('user_history')
        .insert({
          id: dummyId,
          user_id: testUserId,
          prompt: 'TEST_CONNECTION_CHECK',
          result_type: 'formula',
          result_data: { test: true }
        });

      if (writeError) {
        return { exists: true, canRead: true, canWrite: false, error: writeError.message };
      }

      // Clean up test record
      await supabase
        .from('user_history')
        .delete()
        .eq('id', dummyId);

      return { exists: true, canRead: true, canWrite: true };
    } catch (error) {
      return {
        exists: false,
        canRead: false,
        canWrite: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  static async getCurrentUser(): Promise<{
    authenticated: boolean;
    userId?: string;
    error?: string;
  }> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error) {
        return { authenticated: false, error: error.message };
      }

      if (!user) {
        return { authenticated: false, error: 'No user session' };
      }

      return { authenticated: true, userId: user.id };
    } catch (error) {
      return {
        authenticated: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  static async runFullDiagnostic(): Promise<{
    connection: any;
    userHistoryTable: any;
    currentUser: any;
    recommendations: string[];
  }> {
    const connection = await this.testConnection();
    const userHistoryTable = await this.testUserHistoryTable();
    const currentUser = await this.getCurrentUser();

    const recommendations: string[] = [];

    if (!connection.connected) {
      recommendations.push('Database connection failed. Check Supabase URL and API key.');
    }

    if (!userHistoryTable.exists) {
      recommendations.push('user_history table does not exist. Run the SQL commands in database/create_user_history.sql');
    } else if (!userHistoryTable.canWrite) {
      recommendations.push('Cannot write to user_history table. Check RLS policies and permissions.');
    }

    if (!currentUser.authenticated) {
      recommendations.push('User is not authenticated. Login required for history features.');
    }

    return {
      connection,
      userHistoryTable,
      currentUser,
      recommendations
    };
  }
}

// Export a simple function to run diagnostics from console
declare global {
  interface Window {
    testDatabase: () => Promise<void>;
  }
}

if (typeof window !== 'undefined') {
  window.testDatabase = async () => {
    console.log('🔍 Running database diagnostic...');
    const results = await DatabaseTest.runFullDiagnostic();
    console.log('📊 Database Diagnostic Results:', results);
    
    if (results.recommendations.length > 0) {
      console.warn('⚠️ Recommendations:');
      results.recommendations.forEach(rec => console.warn(`  - ${rec}`));
    } else {
      console.log('✅ All systems operational!');
    }
  };
}
