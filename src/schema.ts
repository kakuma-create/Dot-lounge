import {sqliteTable,integer,text} from 'drizzle-orm/sqlite-core'
export const posts=sqliteTable('posts',{id:integer('id').primaryKey({autoIncrement:true}),parent:integer('parent').notNull(),author:text('author').notNull(),kind:text('kind').notNull(),title:text('title').notNull(),body:text('body').notNull(),time:integer('time').notNull()})
